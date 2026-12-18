// Section through the tower. Two open conical shells share six portholes.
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
  quad,
  metal,
  glass,
  cement,
  paint,
  label,
  iron,
  brass,
  sides,
} from './model.js';

const outer = [
  [0, 1.11],
  [0.13, 1.11],
  [0.19, 1.055],
  [0.37, 1.032],
  [1.82, 0.889],
  [2.98, 0.772],
  [4.02, 0.664],
  [4.09, 0.696],
  [4.19, 0.81],
  [4.29, 1.035],
];
const offWhite = cement(0xfffbdf),
  antique = metal(0x966641),
  teal = metal(0x325860);
const stepPaint = metal(0x556769);
const point = (r, h, theta) => [r * Math.sin(theta), h, r * Math.cos(theta)];
const rad = (h) => 1.068 - h * 0.099;
function portholes(p, red, rim) {
  for (let j = 1; j < outer.length; j++) {
    const [low, r1] = outer[j - 1],
      [high, r2] = outer[j];
    const r = (y) => r1 + ((r2 - r1) * (y - low)) / (high - low);
    const center = j === 5 ? 2.36 : j === 6 ? 3.54 : 0,
      n = j === 6 ? 2 : 4;
    const c = [1, 2, 3, 5].includes(j) ? red : offWhite;
    for (let depth of [0, 0.107]) {
      const surface = depth ? cement(0xadac9c) : c;
      const arc = (h) =>
        Array.from({ length: 256 }, (_, i) => {
          const a = (tau * i) / 256,
            y = h(a);
          return point(r(y) - depth, y, a);
        });
      if (center) {
        const cut = (t) => {
          const s = tau / n,
            f = t - Math.round(t / s) * s;
          const offset = Math.sin(f) * r(center);
          return Math.sqrt(Math.max(0, 0.148 ** 2 - offset ** 2));
        };
        skin(p, surface, [arc(() => low), arc((a) => center - cut(a))], true);
        skin(p, surface, [arc((a) => center + cut(a)), arc(() => high)], true);
      } else skin(p, surface, [arc(() => low), arc(() => high)], true);
    }
    if (center)
      for (let i = 0; i < n; i++) {
        const f = group(p, 0, 0, 0, (tau * i) / n);
        const a = group(f, 0, center, r(center));
        a.rotation.x = -0.1;
        cyl(a, teal, 0, 0, -0.036, 0.131, 0.189, 0.131, 40, true).rotation.x = pi / 2;
        ring(a, antique, 0, 0, -0.119, 0.146, 0.025, 0, 0, 36);
        ring(a, rim, 0, 0, 0.016, 0.156, 0.031, 0, 0, 36);
        ring(a, metal(0xdec897), 0, 0, 0.046, 0.148, 0.021, 0, 0, 42);
        ring(a, iron, 0, 0, 0.044, 0.127, 0.008, 0, 0, 36);
        cyl(a, glass(0x4f93a6, 0.152), 0, 0, 0.037, 0.126, 0.004, 0.127, 36).rotation.x = pi / 2;
        sheet(a, paint(0xe3fcff, 5, 0.251), -0.014, 0.038, 0.056, 0.155, 0.026).rotation.z = 0.24;
        for (let j = 0; j < 8; j++)
          ball(
            a,
            brass,
            0.151 * Math.sin((tau * j) / 8),
            0.151 * Math.cos((tau * j) / 8),
            0.068,
            0.011,
            0.011,
            0.008,
            6
          );
      }
  }
  cyl(p, stepPaint, 0, 0.076, 0, 1.023, 0.123);
}
function stairs(p) {
  const count = 25,
    turn = tau * 1.57;
  const step = 4.016 / count;
  const handrail = [];
  cyl(p, teal, 0, 2.22, 0, 0.066, 4.19, 0.066, 16);
  const tread = (j, t, y, e) => point(e, 0.116 + step * (j + 1) + y, 0.106 + (turn * (j + t)) / count);
  for (let j = 0; j < count; j++) {
    const limit = rad(0.116 + (j + 1) * step) - 0.153;
    const pt = (v, h, r) => tread(j, v, h, r);
    const row = (y, r) => Array.from({ length: 6 }, (_, k) => pt(k / 5, y, r));
    skin(p, stepPaint, [
      row(-0.036, limit),
      row(-0.036, 0.057),
      row(0, 0.057),
      row(0, limit),
      row(-0.036, limit),
    ]);
    for (let t of [0, 1])
      quad(
        p,
        t === 0 ? antique : teal,
        pt(t, 0, 0.063),
        pt(t, 0, limit),
        pt(t, -0.036, limit),
        pt(t, -0.036, 0.063)
      );
    rod(p, teal, pt(0.516, -0.134, 0.059), pt(0.516, -0.03, limit - 0.074), 0.013);
    cyl(p, antique, 0, 0.116 + step * (j + 1), 0, 0.081, 0.037);
    if (j % 2 === 0 && j < 23) {
      const mark = pt(0.217, Math.min(0.573, 3.986 - (j + 1) * step), limit - 0.032);
      rod(p, teal, pt(0.217, 0, limit - 0.032), mark, 0.013);
      handrail.push(mark);
    }
  }
  path(p, metal(0xba8351), handrail, 0.023, 68);
  // A locked hatch in the deck above the last tread.
  const hatch = group(p, -0.201, 4.197, -0.321, 0.448);
  box(hatch, teal, 0, 0, 0, 0.572, 0.062, 0.534, 0.017);
  box(hatch, stepPaint, 0, -0.035, 0, 0.513, 0.014, 0.48);
  path(
    hatch,
    brass,
    [
      [-0.062, -0.037, 0.182],
      [-0.058, -0.087, 0.18],
      [0.058, -0.087, 0.18],
      [0.062, -0.037, 0.182],
    ],
    0.01
  );
}
export function shell(p, red, rim) {
  portholes(p, red, rim);
  stairs(p);
}

export function service(p, door) {
  // Bronze threshold, lock, a vent and a drip edge over the entrance.
  box(door, antique, 0, 0.016, 0.108, 0.625, 0.032, 0.095, 0.009);
  box(door, iron, 0, 1.416, 0.044, 0.814, 0.039, 0.214, 0.011).rotation.x = 0.133;
  for (let x of sides) {
    rod(door, iron, [0.319 * x, 1.251, -0.017], [0.319 * x, 1.409, 0.111], 0.013);
    for (let y of [0.277, 0.97]) cyl(door, antique, 0.254 * x, y, 0.137, 0.021, 0.067, 0.021, 10);
  }
  box(door, teal, 0, 0.287, 0.147, 0.284, 0.166, 0.013, 0.006);
  for (let j = 0; j < 5; j++)
    box(door, metal(0x53807c), 0, 0.227 + 0.029 * j, 0.162, 0.263, 0.018, 0.041).rotation.x = 0.288;
  box(door, antique, 0.184, 0.541, 0.143, 0.079, 0.18, 0.015, 0.007);
  ball(door, 0x362c24, 0.185, 0.501, 0.153, 0.011, 0.016, 0.008, 8);
  const plate = group(p, -0.536, 1.025, 0.816, -0.561);
  plate.rotation.x = -0.102;
  box(plate, teal, 0, 0, 0, 0.248, 0.186, 0.039, 0.008);
  label(plate, '立入禁止', '#c84530', '#ffebcd', 0, 0.041, 0.021, 0.227, 0.062);
  label(plate, '凪浦漁協', '#f0eedf', '#1a3640', 0, -0.037, 0.021, 0.229, 0.084);
  // Service equipment on the side facing the breakwater.
  const c = group(p, 0, 0, 0, pi - 0.266);
  const a = group(c, 0, 0.018, 1.093);
  a.rotation.x = -0.099;
  for (let y of [0.524, 1.246]) box(a, iron, 0, y, -0.019, 0.577, 0.057, 0.111);
  box(a, metal(0x647979), 0, 0.893, 0.118, 0.478, 0.729, 0.287, 0.023);
  box(a, metal(0xa5b3ad), 0, 0.89, 0.261, 0.443, 0.694, 0.048, 0.014);
  box(a, teal, 0, 1.087, 0.29, 0.281, 0.159, 0.013);
  label(a, '電 源　02', '#ede7cf', '#254650', 0, 1.088, 0.299, 0.26, 0.069);
  for (let i = 0; i < 6; i++) box(a, metal(0x738880), -0.012, 0.636 + i * 0.032, 0.292, 0.242, 0.014, 0.023);
  rod(a, iron, [0.166, 0.822, 0.316], [0.166, 0.972, 0.316], 0.017);
  path(
    a,
    teal,
    [
      [0.104, 0.604, 0.146],
      [0.126, 0.404, 0.137],
      [0.262, 0.313, 0.093],
      [0.308, 0.212, 0.061],
      [0.312, -0.054, 0.029],
    ],
    0.027,
    17
  );
  for (let j = 0; j < 2; j++) {
    const f = group(p, 0, 0, 0, 2.25 + 0.069 * j);
    const mat = j ? antique : teal;
    rod(f, mat, [0, 0.123, 1.105], [0, 4.166, 0.674], 0.014, 0.014);
    for (let h of [0.595, 1.584, 2.537, 3.661])
      box(f, metal(0x938773), 0, h, rad(h) + 0.032, 0.058, 0.045, 0.075);
  }
}

// Inspection ladder on the sheltered, inner face. Two stainless steel staples
// emerge through the coping so a keeper can reach them from above.
export function footings(root, p) {
  const g = group(root, 9.17, 0, 1.7);
  const zinc = metal(0x869392),
    faded = paint(0x996849, 54);
  const ladder = group(g, 0, 0, 0, -1.357);
  for (let s of sides) {
    const x = s * 0.213;
    path(
      ladder,
      faded,
      [
        [x, -0.644, 1.688],
        [x, 0.41, 1.688],
        [x, 1.32, 1.688],
        [x, 1.667, 1.683],
        [x, 1.731, 1.621],
        [x, 1.729, 1.466],
        [x, 1.647, 1.395],
        [x, 1.371, 1.394],
      ],
      0.029,
      81,
      11
    );
    cyl(ladder, zinc, x, 1.398, 1.39, 0.064, 0.04, 0.065, 12);
    for (let y of [-0.521, 0.287, 1.14]) {
      rod(ladder, teal, [x, y, 1.415], [x, y, 1.69], 0.029);
      box(ladder, faded, x, y, 1.509, 0.136, 0.176, 0.069, 0.01);
      for (let j of sides)
        rod(ladder, antique, [x, y + 0.062 * j, 1.531], [x, y + 0.062 * j, 1.56], 0.014, 0.017, 6);
    }
  }
  for (let j = 0; j < 9; j++) {
    let y = -0.544 + 0.24 * j;
    rod(ladder, j > 6 ? metal(0xe1aa4f) : faded, [-0.21, y, 1.683], [0.21, y, 1.683], 0.022);
  }
  // Segment joints and rusted drain mouths, not a tiled concrete cylinder.
  const joint = cement(0x8b9287);
  for (let i = 0; i < 14; i++) {
    const a = group(g, 0, 0, 0, (tau * i) / 14 + 0.046);
    rod(a, joint, [0, 1.387, 1.166], [0, 1.387, 1.513], 0.004);
    box(a, joint, 0, 1.206, 1.521, 0.009, 0.351, 0.007);
    const f = group(p, 0, 0, 0, ((i + 0.5) * tau) / 14);
    if (i !== 0 && i !== 13) {
      box(f, metal(0xbb3227), 0, 0.176, 1.072, 0.081, 0.093, 0.068, 0.008);
      cyl(f, metal(0x997650), 0, 0.215, 1.082, 0.024, 0.042, 0.022, 6);
      ball(f, metal(0xc1ad77), 0, 0.234, 1.081, 0.016, 0.008, 0.016, 7);
    }
    if (i === 0 || i === 10 || i === 4 || i === 12) {
      cyl(a, faded, 0, 0.841, 1.511, 0.079, 0.105, 0.08, 16).rotation.x = pi / 2;
      cyl(a, teal, 0, 0.841, 1.566, 0.052, 0.007, 0.054, 18).rotation.x = pi / 2;
      ring(a, antique, 0, 0.841, 1.574, 0.059, 0.011);
      for (let j of sides) box(a, faded, 0.023 * j, 0.733, 1.531, 0.01, 0.098, 0.011);
    }
  }
  ring(g, cement(0x808d82), 0, 0.989, 0, 1.538, 0.015, pi / 2, 0, 72, 6);
}
export const dome = [
  [0.76, 0],
  [0.75, 0.047],
  [0.68, 0.116],
  [0.59, 0.187],
  [0.43, 0.252],
  [0.24, 0.306],
  [0.1, 0.39],
  [0.03, 0.493],
  [0, 0.52],
];
export function brasswork(p, lens) {
  const red = metal(0xb8382d);
  for (let j = 0; j < 12; j++) {
    const a = group(p, 0, 0, 0, (tau * j) / 12);
    // Raised standing seams follow the actual domed sheet metal profile.
    const curve = dome.slice(0, -1).map(([r, h]) => [0, 5.743 + h, r + 0.004]);
    for (let k = 1; k < curve.length; k++) {
      rod(a, red, curve[k - 1], curve[k], 0.009, 0.009, 6);
      ball(a, red, ...curve[k], 0.009, 0.009, 0.009, 6);
    }
    ball(a, antique, 0, 5.789, 0.757, 0.012, 0.012, 0.01, 8);
    box(a, red, 0, 5.641, 0.583, 0.091, 0.156, 0.089, 0.008);
    ball(a, antique, 0, 5.629, 0.624, 0.014);
    for (let y of [4.978, 5.345]) box(a, metal(0xc13925), 0, y, 0.583, 0.09, 0.039, 0.073, 0.006);
    box(a, red, 0, 4.482, 0.653, 0.092, 0.061, 0.083, 0.004);
    cyl(a, antique, 0, 4.528, 0.676, 0.021, 0.054, 0.016, 7);
    ball(a, metal(0x943021), 0, 4.401, 1.124, 0.021, 0.021, 0.014, 9);
    if (j % 3 === 1) {
      const f = group(lens, 0, 0, 0, (tau * j) / 12);
      cyl(f, antique, 0, 0, 0.308, 0.012, 0.592, 0.011);
      for (let y of [-0.281, 0.277]) cyl(f, brass, 0, y, 0.308, 0.023, 0.062, 0.019, 8);
    }
  }
  for (let y of [5.657, 5.742, 6.116]) ring(p, red, 0, y, 0, y < 6 ? 0.749 : 0.124, 0.016, pi / 2, 0, 48, 7);
  // A narrow inspection gate and the cord to the rotating optic.
  const gate = group(p, 0, 0, 0, pi);
  box(gate, red, 0, 4.688, 0.642, 0.417, 0.398, 0.05, 0.015);
  for (let j = 0; j < 5; j++) box(gate, antique, 0, 4.567 + j * 0.034, 0.678, 0.27, 0.017, 0.023);
  ball(gate, brass, 0.136, 4.791, 0.683, 0.029);
  path(
    gate,
    iron,
    [
      [-0.174, 4.447, 0.665],
      [-0.238, 4.542, 0.657],
      [-0.28, 4.759, 0.607],
      [-0.217, 4.897, 0.627],
      [-0.187, 4.935, 0.489],
    ],
    0.013
  );
}
