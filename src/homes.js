// Three rooms on the hill. All four walls are built around real openings.
// Room coordinates are local to the house, the finished floor is at .277.
import {
  pi,
  tau,
  group,
  box,
  cyl,
  rod,
  path,
  ring,
  ball,
  sheet,
  skin,
  revolve,
  metal,
  cement,
  wood,
  paint,
  glow,
  brass,
  iron,
  sides,
  rng,
} from './model.js';
import { studyScore, standScore, practice, volume } from './recital.js';
import { summerRoom } from './summer.js';
import { kitchen } from './kitchen.js';
import { mug, thermos } from './fittings.js';

const oak = wood(0x675042),
  cedar = wood(0xac7953),
  bamboo = wood(0xcf9f69);
const pale = metal(0xfff2d1),
  ironware = metal(0x2a5960),
  plaster = cement(0xf2e4c9);

// A lightly pleated curtain with an indigo hem. Panels stay just behind
// the woodwork, and leave the centre of each bay open to the viewer.
function linen(g, x0, b, h, dir, tone) {
  const row = (v, w) =>
    Array.from({ length: 19 }, (_, j) => {
      const u = j / 18;
      const wave = Math.sin(u * 15.71 + 0.38 * v);
      return [x0 + dir * w * u, b + h * v + 0.009 * wave * (1 - v), -0.123 + 0.023 * wave];
    });
  const positions = [
    row(0.031, 0.156),
    row(0.078, 0.149),
    row(0.22, 0.114),
    row(0.35, 0.083),
    row(0.56, 0.125),
    row(0.91, 0.152),
    row(1, 0.165),
  ];
  skin(g, 0xf4e6cc, positions);
  skin(g, tone, [row(0.069, 0.154), row(0.093, 0.15)]).position.z = 0.002;
  box(g, tone, x0 + dir * 0.041, b + 0.341 * h, -0.12, 0.089, 0.031, 0.069, 0.01);
}
function wall(g, w, step, n, front, trim, tone) {
  const top = 1.562,
    open = 0.337;
  // Lintel and full-height outer piers.
  box(g, plaster, 0, 1.743, -0.05, w, 0.362, 0.099);
  let start = -w / 2;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) * 0.5) * step,
      b = front && i === 0 ? 0.269 : 0.616;
    const left = x - open,
      right = x + open;
    const base = 0.232;
    box(g, plaster, (start + left) * 0.5, (base + top) * 0.5, -0.05, left - start, top - base, 0.099);
    if (b > 0.3) box(g, plaster, x, (base + b) * 0.5, -0.05, 2 * open, b - base, 0.098);
    start = right;
    const f = group(g, x, 0, 0);
    const mid = (b + top) / 2,
      h = top - b;
    for (let s of sides) {
      box(f, oak, open * s, mid, 0.018, 0.059, h + 0.078, 0.163, 0.006);
      box(f, oak, 0, mid + (s * h) / 2, 0.018, 0.683, 0.052, 0.166, 0.004);
      box(f, bamboo, s * 0.285, mid, 0.067, 0.026, h - 0.012, 0.027);
    }
    const door = b < 0.3;
    // Sliding glass. The lower fields of the doors are solid cedar.
    const foot = door ? 0.532 : b;
    sheet(f, paint(0xb9d9cd, 24, door ? 0.136 : 0.086), 0, (foot + top) / 2, 0.029, 0.617, top - foot);
    if (door) {
      box(f, wood(0x805e43), 0, 0.398, 0.031, 0.628, 0.247, 0.063);
      for (let j = 0; j < 6; j++) box(f, cedar, (j - 2.5) * 0.102, 0.398, 0.072, 0.092, 0.189, 0.032, 0.006);
    }
    for (let j of door ? [-1, 0, 1] : [0]) {
      box(f, bamboo, j * 0.139, (foot + top) / 2, 0.064, 0.018, top - foot, 0.027);
    }
    for (let y of door ? [0.519, 1.313] : [b + 0.24, 1.37]) box(f, bamboo, 0, y, 0.065, 0.62, 0.023, 0.029);
    box(f, trim, 0, top + 0.097, 0.161, 0.775, 0.045, 0.317, 0.007).rotation.x = 0.17;
    if (!door) {
      box(f, cedar, 0, b - 0.051, 0.081, 0.728, 0.054, 0.237, 0.005);
      if (n > 2 && (i === 1 || i === n - 1)) linen(f, i === 1 ? -0.316 : 0.316, b, h, i === 1 ? 1 : -1, tone);
    }
  }
  box(g, plaster, (start + w / 2) * 0.5, (top + 0.232) * 0.5, -0.05, w / 2 - start, top - 0.232, 0.099);
  box(g, oak, 0, 0.252, 0.018, w, 0.064, 0.105);
  if (n === 3 && !front) {
    // Woven bamboo shade, rolled up unevenly at each rear window.
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * step,
        h = 8 + (i % 2) * 7;
      rod(g, cedar, [x - 0.378, 1.584, -0.137], [x + 0.378, 1.584, -0.137], 0.022);
      for (let j = 0; j < h; j++)
        box(g, j % 3 ? bamboo : cedar, x, 1.559 - j * 0.028, -0.138, 0.676, 0.019, 0.013);
      for (let s of sides)
        rod(g, oak, [x + 0.201 * s, 1.584, -0.151], [x + 0.201 * s, 1.56 - h * 0.028, -0.151], 0.005);
      rod(g, cedar, [x - 0.342, 1.561 - h * 0.028, -0.138], [x + 0.342, 1.561 - h * 0.028, -0.138], 0.023);
    }
  }
  box(g, oak, 0, 1.852, 0.011, w, 0.104, 0.133);
  for (let s of sides) box(g, oak, s * (w / 2 - 0.049), 1.066, 0.016, 0.093, 1.706, 0.094);
}
function floor(a, room) {
  if (room === 0) {
    for (let i = -1; i <= 1; i++)
      for (let j of sides) {
        const g = group(a, i * 0.94, 0.273, j * 0.545);
        box(g, paint(i ? 0xcab572 : 0xc6b775, 35), 0, 0, 0, 0.931, 0.021, 1.078);
        for (let s of sides) box(g, 0x32655d, s * 0.457, 0.012, 0, 0.017, 0.005, 1.071);
      }
  } else {
    for (let j = 0; j < 12; j++) {
      box(
        a,
        wood([0xb98157, 0xc68c5d, 0xc28c5e, 0xbf9164][j % 4]),
        0,
        0.269,
        (j - 5.5) * 0.184,
        2.873,
        0.027,
        0.182
      );
    }
  }
  box(a, plaster, 0, 1.922, 0, 3.006, 0.073, 2.41);
  for (let j = -2; j <= 2; j++) box(a, oak, j * 0.611, 1.849, 0, 0.07, 0.097, 2.343);
  for (let s of sides) {
    box(a, oak, s * 1.394, 1.064, 1.086, 0.089, 1.61, 0.092);
    box(a, oak, s * 1.394, 1.064, -1.086, 0.089, 1.61, 0.092);
  }
}
function truss(a, trim) {
  for (let s of sides) {
    const e = group(a, 0, 0, 0, s === 1 ? 0 : pi);
    const zinc = metal(0x617675);
    rod(e, zinc, [-1.655, 1.881, 1.542], [1.655, 1.881, 1.542], 0.047, 0.047, 14);
    for (let j = 0; j < 7; j++) {
      let x = -1.59 + j * 0.53;
      box(e, metal(0x929d92), x, 1.878, 1.541, 0.028, 0.109, 0.104, 0.008);
      rod(e, oak, [x, 1.791, 1.251], [x, 1.857, 1.48], 0.02);
    }
    path(
      e,
      zinc,
      [
        [-1.528, 0.027, 1.443],
        [-1.505, 0.088, 1.324],
        [-1.504, 0.241, 1.317],
        [-1.503, 1.589, 1.317],
        [-1.518, 1.733, 1.351],
        [-1.518, 1.833, 1.532],
        [-1.518, 1.886, 1.541],
      ],
      0.036,
      28,
      9
    );
    for (let y of [0.217, 1.394]) {
      box(e, metal(0x87918e), -1.509, y, 1.291, 0.099, 0.041, 0.114, 0.006);
      cyl(e, iron, -1.506, y, 1.321, 0.045, 0.019);
    }
    // Individual fired half-round ends beneath the last course of tiles.
    for (let j = 0; j < 18; j++) {
      const x = ((j - 8.5) * 3.358) / 18;
      cyl(e, trim, x, 1.977, 1.55, 0.052, 0.039, 0.054, 12).rotation.x = pi / 2;
      cyl(e, metal(0x888472), x, 1.977, 1.571, 0.023, 0.007, 0.023, 9).rotation.x = pi / 2;
    }
  }
}
function shade(a, material) {
  const g = group(a, 0.211, 1.926, 0.108);
  cyl(g, iron, 0, -0.164, 0, 0.006, 0.323);
  cyl(g, brass, 0, -0.227, 0, 0.049, 0.056);
  cyl(g, material, 0, -0.274, 0, 0.178, 0.075, 0.05, 28, true);
  cyl(g, glow(0xffdfa1), 0, -0.311, 0, 0.165, 0.003, 0.165, 28);
  ball(g, glow(0xfff2c7), 0, -0.321, 0, 0.053, 0.056, 0.053);
  ring(g, brass, 0, -0.312, 0, 0.178, 0.007, pi / 2);
}
function table(g, w, d, h, material = cedar) {
  box(g, material, 0, h - 0.026, 0, w, 0.052, d, 0.012);
  for (let s of sides)
    for (let j of sides)
      box(
        g,
        oak,
        s * (w * 0.5 - 0.046),
        (h - 0.035) * 0.5,
        j * (d * 0.5 - 0.047),
        0.048,
        h - 0.039,
        0.049,
        0.005
      );
}
function cushion(a, x, z, yaw, color) {
  const g = group(a, x, 0.286, z, yaw);
  // A zabuton with a pinched seam. The top and sides share the outline,
  // including the four depressions where the ties go through the filling.
  const outline = (a, t) => {
    const u = Math.cos(a),
      v = Math.sin(a);
    const w = Math.pow(Math.abs(u) ** 8 + Math.abs(v) ** 8, -1 / 8);
    return [u * w * (0.211 + 0.0031 * Math.sin(a * 8)) * t, v * w * (0.205 + 0.0029 * Math.cos(a * 10)) * t];
  };
  const edge = (t, y, button = 0) =>
    Array.from({ length: 64 }, (_, i) => {
      const [x, z] = outline((tau * i) / 64, t);
      const tuck = Math.exp(-((Math.abs(x) - 0.079) ** 2 + (Math.abs(z) - 0.082) ** 2) * 1321);
      const wrinkle = 0.0031 * t * (Math.sin((i * tau) / 8 + 0.437) + 0.84 * Math.cos((i * tau) / 4 + t * 4));
      return [x, y - 0.019 * tuck * button + wrinkle, z];
    });
  const rows = [
    edge(0, 0.003),
    edge(0.803, 0.003),
    edge(0.908, 0.012),
    edge(0.982, 0.034),
    edge(0.99, 0.042),
    edge(0.983, 0.052),
    edge(0.976, 0.058),
  ];
  for (let j = 18; j >= 0; j--) {
    const t = j / 19;
    rows.push(edge(t, 0.105 - 0.045 * t ** 3.41, 1));
  }
  skin(g, paint(color, 13), rows, true);
  skin(g, 0xe2b676, [edge(0.994, 0.044), edge(1, 0.047), edge(0.99, 0.052)], true);
  for (let i of sides)
    for (let j of sides) {
      const t = group(g, 0.079 * i, 0.087, 0.082 * j);
      ball(t, 0xffe7b8, 0, 0, 0, 0.009, 0.004, 0.009, 9);
      for (let s of sides)
        rod(t, 0xffe7b8, [-0.006 * s, 0.003, -0.006], [0.005 * s, 0.003, 0.007], 0.0018, 0.0018, 5);
    }
}
function bookshelf(a, x, z, ry) {
  const g = group(a, x, 0.283, z, ry),
    r = rng(508);
  box(g, oak, 0, 0.551, -0.131, 0.882, 1.106, 0.025);
  for (let i of sides) box(g, cedar, 0.426 * i, 0.55, 0, 0.029, 1.1, 0.271);
  for (let j = 0; j <= 4; j++) {
    const y = 0.025 + 0.268 * j;
    box(g, cedar, 0, y, 0, 0.881, 0.027, 0.275);
    if (j === 4) break;
    let x = -0.399;
    for (let i = 0; i < 20; i++) {
      const w = r(0.024, 0.066),
        h = r(0.149, 0.221),
        d = r(0.133, 0.187);
      if (x + w > 0.388) break;
      const v = group(g, x + w / 2, y + 0.014, 0.034);
      volume(v, w, h, d, i + 7 * j);
      x += w + 0.004;
    }
  }
}
function citrus(g, x, y, z) {
  const p = group(g, x, y, z);
  revolve(
    p,
    metal(0x426982),
    0,
    0,
    0,
    [
      [0, 0.002],
      [0.062, 0.002],
      [0.07, 0.008],
      [0.118, 0.033],
      [0.127, 0.049],
      [0.121, 0.052],
      [0.107, 0.033],
      [0.061, 0.016],
      [0, 0.013],
    ],
    28
  );
  ring(p, pale, 0, 0.05, 0, 0.124, 0.004, pi / 2);
  ring(p, pale, 0, 0.022, 0, 0.091, 0.002, pi / 2);
  for (let j = 0; j < 4; j++) {
    const angle = j * 2.094 + 0.878,
      d = j === 3 ? 0 : 0.056;
    const q = group(p, d * Math.sin(angle), 0.061 + 0.068 * (j === 3), d * Math.cos(angle), angle + 0.4);
    q.rotation.z = j === 3 ? 0.329 : 0.113 * (j - 1);
    const section = Array.from({ length: 13 }, (_, i) => {
      const t = (i * pi) / 12;
      return Array.from({ length: 24 }, (_, k) => {
        const a = (k * tau) / 24,
          r = 0.047 * Math.sin(t) * (1 + 0.023 * Math.sin(8 * a));
        return [r * Math.sin(a), -0.043 * Math.cos(t) + 0.005 * Math.cos(t) ** 9, r * Math.cos(a)];
      });
    });
    skin(q, j % 2 ? 0xf29a23 : 0xf9891b, section, true);
    ball(q, 0x71913b, 0, 0.039, 0, 0.009, 0.003, 0.008, 8);
    cyl(q, 0x536830, 0, 0.042, 0, 0.0025, 0.007, 0.002, 5);
    if (j % 2) {
      skin(q, 0x6a9234, [
        [
          [0, 0.043, 0],
          [0, 0.043, 0],
          [0, 0.043, 0],
        ],
        [
          [0.018, 0.047, -0.009],
          [0.021, 0.05, 0.001],
          [0.018, 0.046, 0.009],
        ],
        [
          [0.04, 0.041, -0.003],
          [0.041, 0.041, -0.002],
          [0.04, 0.041, -0.001],
        ],
      ]);
    }
  }
}
function teaRoom(a, updates) {
  const g = group(a, -0.119, 0.283, -0.031, 0.22);
  cyl(g, cedar, 0, 0.231, 0, 0.429, 0.051, 0.434, 36);
  ring(g, oak, 0, 0.231, 0, 0.433, 0.009, pi / 2, 0, 36);
  for (let j = 0; j < 3; j++)
    cyl(g, oak, 0.263 * Math.sin((j * tau) / 3), 0.108, 0.263 * Math.cos((j * tau) / 3), 0.023, 0.215, 0.031);
  citrus(g, 0.116, 0.258, 0.083);
  mug(g, 0.126, 0.258, -0.169, 0.04);
  mug(g, -0.243, 0.258, 0.058, 0.044);
  thermos(g, -0.073, 0.258, -0.129, 0.83);
  cushion(a, -0.721, 0.224, 0.057, 0x33717a);
  cushion(a, 0.036, -0.716, -0.321, 0x819146);

  const cabinet = group(a, -1.174, 0.284, -0.456, pi / 2);
  box(cabinet, oak, 0, 0.208, 0, 1.003, 0.419, 0.408, 0.016);
  box(cabinet, cedar, 0, 0.426, 0, 1.057, 0.042, 0.43, 0.006);
  for (let j of sides)
    for (let k = 0; k < 2; k++) {
      box(cabinet, cedar, j * 0.247, 0.117 + k * 0.189, 0.212, 0.475, 0.17, 0.016, 0.003);
      const pull = group(cabinet, j * 0.247, 0.117 + k * 0.189, 0.221);
      box(pull, wood(0xbe8052), 0, 0, 0, 0.44, 0.137, 0.008, 0.004);
      for (let s of sides) {
        box(pull, ironware, s * 0.2, 0, 0.006, 0.009, 0.127, 0.004);
        box(pull, ironware, 0, s * 0.062, 0.006, 0.401, 0.009, 0.004);
        cyl(pull, metal(0x5e5740), s * 0.051, 0.009, 0.011, 0.022, 0.009, 0.02).rotation.x = pi / 2;
      }
      path(
        pull,
        metal(0xc59456),
        [
          [-0.051, 0.009, 0.012],
          [-0.049, 0.008, 0.031],
          [-0.031, -0.012, 0.035],
          [0.031, -0.012, 0.035],
          [0.049, 0.008, 0.031],
          [0.051, 0.009, 0.012],
        ],
        0.0045,
        18,
        6
      );
    }
  summerRoom(a, g, cabinet, updates);
}
function study(a) {
  bookshelf(a, -1.24, -0.291, pi / 2);
  const g = group(a, 0.178, 0.282, -0.346, -0.092);
  table(g, 1.487, 0.691, 0.552, cedar);
  const lamp = group(g, -0.544, 0.552, -0.13, 0.513);
  cyl(lamp, ironware, 0, 0.017, 0, 0.097, 0.034, 0.091);
  rod(lamp, iron, [0, 0.019, 0], [0, 0.267, -0.071], 0.014);
  rod(lamp, iron, [0, 0.267, -0.071], [0.001, 0.42, 0.093], 0.012);
  ball(lamp, brass, 0, 0.267, -0.071, 0.024);
  const head = group(lamp, 0, 0.382, 0.113);
  head.rotation.x = -0.462;
  cyl(head, ironware, 0, 0, 0, 0.102, 0.111, 0.061, 21);
  cyl(head, glow(0xffde93), 0, -0.056, 0, 0.092, 0.008, 0.096, 21);
  // The same brass band as the pair of cases on the quay.
  const score = group(g, 0.067, 0.619, 0.003);
  score.rotation.x = 0.372;
  box(score, 0x245760, 0, -0.004, 0, 0.509, 0.028, 0.279, 0.007);
  studyScore(score);
  box(g, oak, 0.067, 0.568, 0.145, 0.526, 0.032, 0.019, 0.003);
  box(g, brass, 0.067, 0.581, 0.145, 0.528, 0.011, 0.02, 0.003);
  for (let s of sides) box(g, oak, s * 0.136 + 0.067, 0.604, -0.096, 0.027, 0.104, 0.071, 0.006);
  mug(g, 0.492, 0.552, 0.14, 0.051);
  const books = [];
  for (let i = 0; i < 4; i++) {
    const b = group(g, 0.482, 0.558 + 0.042 * i, -0.144, 0.084 * i);
    books.push(b);
    box(b, 0xf2e6c5, 0, 0.015, 0, 0.137, 0.034, 0.189);
    const cover = [0x909341, 0xb84138, 0x376281, 0xbc8849][i];
    box(b, cover, 0, -0.003, 0, 0.145, 0.006, 0.203);
    box(b, cover, -0.069, 0.014, 0, 0.007, 0.035, 0.203);
    box(b, cover, 0, 0.032, 0, 0.145, 0.008, 0.203);
  }
  practice(g, lamp, books);
  const chair = group(g, -0.094, 0, 0.574, pi - 0.22);
  table(chair, 0.39, 0.371, 0.326, 0x425e65);
  for (let s of sides) box(chair, oak, s * 0.149, 0.473, -0.152, 0.034, 0.443, 0.036);
  box(chair, cedar, 0, 0.661, -0.152, 0.354, 0.137, 0.041, 0.009);
  const stand = group(a, 1.084, 0.283, 0.401, -0.58);
  for (let i = 0; i < 3; i++)
    rod(
      stand,
      iron,
      [0, 0.13, 0],
      [0.211 * Math.sin((i * tau) / 3), 0, 0.211 * Math.cos((i * tau) / 3)],
      0.011
    );
  cyl(stand, iron, 0, 0.473, 0, 0.011, 0.857, 0.009);
  const lectern = group(stand, 0, 0.879, 0);
  lectern.rotation.x = -0.312;
  box(lectern, iron, 0, 0, 0, 0.489, 0.316, 0.018, 0.01);
  box(lectern, iron, 0, -0.153, 0.019, 0.503, 0.015, 0.056);
  standScore(lectern);
}
function shoes(a, room) {
  const g = group(a, -0.709, 0.202, 1.524, 0.081);
  for (let s of sides) {
    const j = group(g, 0.069 * s, 0, -0.013 * s, 0.128 * s);
    box(j, 0x472f27, 0, 0.011, 0, 0.096, 0.021, 0.162, 0.01);
    box(j, room === 2 ? 0xe9d4af : 0xa46538, 0, 0.026, 0, 0.094, 0.014, 0.153, 0.007);
    path(
      j,
      [0x87332a, 0x3c5247, 0x335c83][room],
      [
        [-0.041, 0.032, 0],
        [0, 0.071, 0.02],
        [0.041, 0.032, 0],
      ],
      0.012,
      8,
      5
    );
  }
}
export function furnish(a, trim, room, updates) {
  const fabric = [0x53798b, 0xbd6046, 0x8e9c4b][room];
  for (let s of sides) {
    wall(group(a, 0, 0, s * 1.2175, s > 0 ? 0 : pi), 3.036, 0.792, 3, s > 0, trim, fabric);
    wall(group(a, s * 1.517, 0, 0, (s * pi) / 2), 2.233, 1.064, 2, false, trim, fabric);
  }
  floor(a, room);
  truss(a, trim);
  shade(a, [0xc3813a, 0xa8472b, 0x377370][room]);
  shoes(a, room);
  if (room === 0) teaRoom(a, updates);
  if (room === 1) kitchen(a, table, citrus);
  if (room === 2) study(a);
}
