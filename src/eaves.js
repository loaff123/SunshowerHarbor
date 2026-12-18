// Folded sheet-metal roof over the two waterside buildings.
// Roof panels follow the slope. The gutters stay horizontal.
import {
  pi,
  group,
  box,
  cyl,
  rod,
  ball,
  ring,
  path,
  skin,
  quad,
  wood,
  metal,
  paint,
  revolve,
  iron,
  brass,
  sides,
  rng,
  waterdrop,
} from './model.js';
import { H } from './quay.js';

const zinc = metal(0x98b0ac),
  galvanized = metal(0xc0c8bb),
  rubber = 0x344249;
const gutterRadius = 0.078;
function trough(p, w, r, finish, ends = false) {
  const cross = Array.from({ length: 15 }, (_, i) => {
    const a = pi * (i / 14 - 0.5);
    return [-r * Math.cos(a), r * Math.sin(a)];
  });
  cross.unshift([0.021, -r]);
  cross.push([0.021, r]);
  skin(
    p,
    finish,
    sides.map((s) => cross.map(([y, z]) => [(s * w) / 2, y, z]))
  );
  if (!ends) return;
  for (const s of sides) {
    rod(p, zinc, [-w / 2, 0.021, s * r], [w / 2, 0.021, s * r], 0.0105, 0.0105, 9);
    const cap = group(p, (s * w) / 2, 0, 0);
    skin(cap, metal(0x7d8e88), [cross.map(([y, z]) => [0, y, z]), cross.map(([y, z]) => [0, 0.021, z])]);
    trough(cap, 0.033, r + 0.003, zinc);
    ball(cap, brass, s * 0.001, -0.014, 0, 0.006, 0.011, 0.011, 8);
  }
  // A thin meniscus down inside the channel, visible from a steep angle.
  const span = Math.sqrt(r * r - 0.036 * 0.036);
  quad(
    p,
    paint(0x5c97a1, 57),
    [-w / 2, -0.036, -span],
    [-w / 2, -0.036, span],
    [w / 2, -0.036, span],
    [w / 2, -0.036, -span]
  );
}
function shoe(p, x, h, d, waiting) {
  const z = waiting ? 2.144 : 2.116;
  const a = group(p, x, 0, z);
  const reach = d / 2 + 0.117 - z;
  const spout = waiting ? 0.087 : 0.119;
  const shaft = metal(waiting ? 0x789a91 : 0x96adae);
  // The small outward bend ends above a removable slotted grate.
  path(
    a,
    shaft,
    [
      [0, 0.088, spout],
      [0, 0.132, spout * 0.35],
      [0, 0.201, 0.003],
      [0, 0.318, 0],
      [0, h - 0.523, 0],
      [0, h - 0.428, 0.004],
      [0, h - 0.309, reach - 0.017],
      [0, h - 0.259, reach],
      [0, h - 0.144, reach],
    ],
    0.042,
    39,
    14
  );
  for (const y of [0.371, h * 0.643, h - 0.569]) {
    box(a, iron, 0, y, -0.064, 0.076, 0.039, 0.094, 0.006);
    cyl(a, zinc, 0, y, 0, 0.047, 0.052, 0.047, 14);
    for (let s of sides) ring(a, iron, 0, y + 0.022 * s, 0, 0.047, 0.004, pi / 2, 0, 16, 5);
    ball(a, brass, 0, y, 0.047, 0.007, 0.007, 0.006, 7);
  }
  const end = group(a, 0, 0.088, spout);
  end.rotation.x = -Math.atan2(spout * 0.65, 0.044);
  cyl(end, shaft, 0, 0.012, 0, 0.048, 0.041, 0.048, 16, true);
  ring(end, galvanized, 0, -0.009, 0, 0.044, 0.005, pi / 2, 0, 18, 5);
  cyl(end, 0x192d34, 0, -0.004, 0, 0.041, 0.005, 0.041, 16);
  const strainer = group(a, 0, 0, spout + 0.019);
  box(strainer, 0x1d3944, 0, 0.005, 0, 0.196, 0.01, 0.192, 0.004);
  for (let j = -3; j <= 3; j++) box(strainer, iron, 0.026 * j, 0.012, 0, 0.013, 0.013, 0.173, 0.003);
  for (const s of sides) {
    box(strainer, zinc, s * 0.095, 0.009, 0, 0.014, 0.017, 0.201, 0.003);
    box(strainer, zinc, 0, 0.009, s * 0.094, 0.18, 0.017, 0.012, 0.003);
    ball(strainer, brass, s * 0.077, 0.017, 0.094, 0.0045);
  }
  ball(end, waterdrop, 0, -0.015, -0.042, 0.011, 0.011, 0.015, 8);
}
export function rainGoods(g, half, w, d, h, s, run, c, ridge, drips) {
  const waiting = w < 5.6,
    n = Math.floor(w / 0.385),
    r = rng(753 + (s + 1) * 234 + (waiting ? 7 : 0));
  const coat = metal(c);
  for (let j = 1; j < n; j++) {
    const x = ((j - n * 0.5) * w) / n;
    box(half, coat, x, 0.084, 0, 0.032, 0.042, run - 0.012, 0.005);
    box(half, metal(ridge), x, 0.102, 0, 0.037, 0.009, run - 0.025, 0.003);
    for (let k of [-1, 0, 1]) {
      const z = k * (run * 0.5 - 0.161);
      cyl(half, metal(ridge), x, 0.108, z, 0.016, 0.005, 0.016, 9);
      cyl(half, j % 4 ? zinc : galvanized, x, 0.112, z, 0.01, 0.007, 0.011, 6);
    }
    if (j % 3 !== 0) ball(half, waterdrop, x - 0.006, 0.086, s * (run * 0.5 - 0.004), 0.008, 0.013, 0.011, 8);
  }
  for (let j = 0; j < 4; j++)
    box(half, wood(0x9f6141), (j - 1.5) * w * 0.293, -0.165, 0, 0.103, 0.096, run - 0.028);
  box(half, coat, 0, 0.043, s * (run * 0.5 + 0.017), w - 0.063, 0.043, 0.018, 0.004);
  const channel = group(g, 0, h - 0.048, s * (d / 2 + 0.117));
  trough(channel, w, gutterRadius, metal(ridge), true);
  const brackets = waiting ? 8 : 9;
  const outlets = s < 0 ? (waiting ? [-2.079, 2.079] : [-2.645, 2.645]) : waiting ? [-2.214] : [-2.83, 2.714];
  for (let j = 0; j < brackets; j++) {
    const x = (j / (brackets - 1) - 0.5) * (w - 0.302);
    if (outlets.some((u) => Math.abs(x - u) < 0.114)) continue;
    const clip = group(channel, x, 0, 0);
    trough(clip, 0.042, 0.085, zinc);
    box(clip, galvanized, 0, 0.02, 0.085 * s, 0.045, 0.023, 0.029, 0.005);
    box(clip, zinc, 0, -0.09, -s * 0.088, 0.039, 0.027, 0.18, 0.006);
    ball(clip, brass, 0, 0.02, s * 0.099, 0.008, 0.008, 0.006, 7);
  }
  for (const x of outlets) {
    revolve(
      channel,
      zinc,
      x,
      0,
      0,
      [
        [0.049, -0.163],
        [0.05, -0.15],
        [0.054, -0.15],
        [0.054, -0.105],
        [0.074, -0.08],
        [0.079, -0.048],
        [0.074, -0.038],
      ],
      18
    );
    ring(channel, iron, x, -0.134, 0, 0.055, 0.005, pi / 2, 0, 15, 6);
    if (s > 0) shoe(g, x, h, d, waiting);
  }
  for (let j = 0; j < 23; j++) {
    const x = r(-0.48, 0.48) * w;
    if (outlets.some((u) => Math.abs(x - u) < 0.119)) continue;
    const k = r(0.004, 0.011);
    ball(channel, waterdrop, x, -0.078, 0, k, k * r(0.88, 1.47), k, 7);
  }
  if (s > 0) {
    const xs = waiting ? [-0.302, 0.937] : [-0.096, 1.56];
    drips.push({ owner: channel, pts: xs.map((x) => [x, -0.078, 0.006]), bottom: H, eaves: true });
  }
}
