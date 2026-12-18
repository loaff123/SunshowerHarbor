import {
  V,
  pi,
  tau,
  group,
  live,
  cyl,
  path,
  chunk,
  skin,
  paint,
  rock,
  rng,
  smooth,
  clamp,
  mix,
} from './model.js';
import { fish } from './fish.js';
import { U } from './light.js';
import { hermit } from './hermit.js';
import { littoral } from './littoral.js';
import { salvage } from './salvage.js';
import { west, north } from './quay.js';
import { seabedHeight as sand, openSand } from './sand.js';

function shoreLife(p, r, x, z, ry, length) {
  const a = group(p, x, 0, z, ry);
  const colors = [0xdacda7, 0x99aa8f, 0xeff1cd, 0x9e9a80, 0xb8b89d];
  for (let j = 0; j < 39; j++) {
    const cx = r(0.21, length - 0.23),
      cy = r(-1.055, 0.219);
    if (ry && cx > 4.5 && cx < 7.31) continue;
    let count = 1 + Math.round(r(1, 13));
    for (let i = 0; i < count; i++) {
      const size = r(0.027, 0.082),
        qx = cx + r(-0.222, 0.222),
        qy = cy + r(-0.101, 0.098);
      if (i % 4 === 0) {
        const g = group(a, qx, qy, 0.015);
        g.rotation.z = r(-1, 1);
        chunk(g, rock(0x737569), 0, 0, 0, size, 0.109, size * 0.718, 1);
        for (let j = 0; j < 3; j++)
          path(
            g,
            rock(0xd0c2a8),
            [
              [0, -0.093, 0],
              [(j - 1) * size * 0.56, 0.009, size * 0.694],
              [(j - 1) * size * 0.739, 0.073, 0.019],
            ],
            0.006,
            5,
            3
          );
      } else {
        const c = rock(r.pick(colors));
        cyl(a, c, qx, qy, 0.026, size, size * 1.14, size * 0.556, 7).rotation.x = pi / 2;
        cyl(a, 0x504e40, qx, qy, 0.027 + size * 0.571, size * 0.327, 0.005, size * 0.327, 6).rotation.x =
          pi / 2;
      }
    }
  }
}
// Each shoal has its own depth and figure-eight route. Keep the taller
// blades along the margins, with short eelgrass in the swimming lanes.
const waters = [
  [2.374, -1.239, 9.777, 10, 1.687],
  [7.691, -1.144, 6.634, 6, 1.436],
  [-1.162, -1.162, 5.958, 5, 1.296],
  [2.409, -1.477, -1.737, 6, 2.86],
];
function canopy(x, z) {
  let limit = -0.21;
  for (const [m, y, n, , span] of waters) {
    const dx = Math.abs(x - m) - span,
      dz = Math.abs(z - n) - 0.46;
    const edge = Math.max(dx - 0.23, dz);
    limit = Math.min(limit, mix(y - 0.501, -0.21, smooth(1.055, 1.965, edge)));
  }
  return limit;
}
function meadow(root, r, stems, kelp = false, hanging = false) {
  const g = live(root);
  g.name = 'Kelp bed';
  g.userData.submerged = true;
  const kelpPalette = [0x73902a, 0x8da136, 0x507f28, 0x648536, 0x428151, 0x83952c];
  const green = [0x237457, 0x4e9244, 0x739d37, 0x39884e, 0x276746, 0x8ab644];
  for (const [x, z, sc] of stems) {
    const y = hanging ? -0.19 : sand(x, z) - 0.071;
    const base = group(g, x, y, z, r(0, tau));
    const reserve = openSand(x, z),
      top = canopy(x, z);
    for (let i = 0; i < (kelp ? 7 : 12); i++) {
      let w = r(0.028, 0.058) * sc * (kelp ? 1.733 : 1);
      let len = r(0.47, 1.361) * sc,
        off = r(0.083, 0.468) * sc,
        ph = r(0, tau);
      if (!hanging) {
        const room = Math.max(0.354, top - y);
        const blend = smooth(0.72, 1.765, len / room);
        len = Math.min(0.997 * room, mix(len, room * (0.894 + 0.106 * Math.sin(ph)), blend));
      }
      const a = group(base, r(-0.13, 0.13), 0, r(-0.127, 0.128), r(0, tau));
      const rows = [];
      const sections = kelp ? 19 : 12;
      for (let j = 0; j <= sections; j++) {
        const t = j / sections;
        const taper = 0.087 + Math.sin(pi * (0.069 + t * 0.927));
        const f = w * taper * (0.85 + 0.15 * Math.sin(6 * pi * t + ph));
        const dx = Math.sin(8 * t + ph) * 0.054 * sc * t,
          dy = t * len * (hanging ? -1 : 1);
        const dz = off * t * t + Math.sin(4 * t + ph) * 0.085 * t;
        const twist = 0.793 * t * Math.sin(4.61 * t + ph);
        const edge = Math.sin(23.7 * t + ph) * 0.112;
        const row = [];
        for (let k = -2; k <= 2; k++) {
          const x = f * (k / 2 + edge * Math.abs(k) * 0.489);
          const z = f * (0.319 - 0.165 * Math.abs(k) + edge * k * 0.93);
          row.push([
            dx + x * Math.cos(twist) - z * Math.sin(twist),
            dy,
            dz + z * Math.cos(twist) + x * Math.sin(twist),
          ]);
        }
        rows.push(row);
      }
      skin(a, paint(r.pick(kelp ? kelpPalette : green), hanging ? 71 : 62), rows);
      if (reserve < 0.058) base.remove(a);
      else if (reserve < 0.24) a.scale.set(0.624, 0.66, 0.624);
    }
  }
}
// Stagger the swimming lanes horizontally and vertically, leaving the
// front low slot to the striped fish. The fastest turns happen near the
// two ends of the figure eight, with individuals entering at different times.
const lanes = [
  [-0.202, -0.149, 0.363],
  [-0.086, -0.072, -0.636],
  [0.694, 0.127, -0.418],
  [0.53, -0.145, 0.119],
  [-0.847, -0.162, 0.042],
  [-0.815, 0.116, -0.558],
  [-0.059, 0.176, 0.481],
  [0.011, 0.121, -0.093],
  [0.583, 0.061, 0.665],
  [-0.893, 0.114, 0.427],
];
function school(root, updates, x, y, z, r, count, span, index) {
  const members = [];
  for (let j = 0; j < count; j++) {
    const v = index === 1 ? 1 : index === 2 ? 2 : j === 0 ? 1 : 0;
    const [m, swim] = fish(root, v, r(0.394, 0.716));
    const [xx, yy, zz] = lanes[j];
    const off = xx + r(-0.044, 0.044),
      height = yy + r(-0.018, 0.018),
      depth = zz + r(-0.033, 0.033);
    members.push({ m, swim, off, height, depth, ph: r(0, tau), speed: r(5, 8) });
    m.rotation.order = 'YXZ';
  }
  let start = -100,
    armed = true;
  updates.push((t, camera, context) => {
    const a = t * 0.357 + index * 1.764 + 0.531,
      cx = x + Math.sin(a) * span,
      cz = z + Math.sin(2 * a) * 0.46;
    const dist = camera.position.distanceTo(V(cx, y, cz));
    if (context?.resume) {
      start = index === 0 && t >= 41.57 ? 41.57 : -100;
      armed = dist > 3.74 || t - start > 5.1;
    }
    if (!context?.film) {
      if (dist > 3.74 || start > t) {
        armed = true;
        if (start > t) start = -100;
      }
      if (armed && dist < 2.9 && t - start > 5.1) {
        start = t;
        armed = false;
      }
    }
    const age = t - (context?.film ? (index === 0 ? 41.57 : -100) : start);
    // Split across the course in which the school was swimming when the
    // visitor arrived. A slower return lets the two flanks curl back in.
    // This is a closed path in time. No state is integrated between frames.
    const current = U.drift.value[index];
    const pressure = 0.386 + 0.487 * smooth(0.04, 0.57, age) * smooth(2.39, 1.06, age);
    const late = a - 0.131;
    current.set(
      x + Math.sin(late) * span,
      z + Math.sin(late * 2) * 0.46,
      pressure * span * 0.357 * Math.cos(late),
      pressure * 0.3284 * Math.cos(2 * late)
    );
    const middle = a + 0.357 * (0.419 - age);
    const tangent = Math.atan2(span * Math.cos(middle), 0.92 * Math.cos(2 * middle));
    const f = Math.sin(tangent),
      c = Math.cos(tangent);
    for (const { m, swim, off, height, depth, ph, speed } of members) {
      const q = a + off * 0.051 + 0.021 * Math.sin(a * 1.917 + ph);
      const dq = 0.357 + 0.01437 * Math.cos(a * 1.917 + ph);
      const side = off * c - depth * f,
        along = off * f + depth * c;
      const splay = (0.479 * Math.tanh(5.32 * side) + 0.165 * side) * (span < 1.6 ? 0.82 : 1);
      const dash = 0.139 + 0.136 * along;
      const sx = splay * c + dash * f,
        sz = -splay * f + dash * c;
      const sy = height * 0.354;
      const local = age - 0.061 * (1 + Math.sin(ph * 2.79));
      const flee = 0.838 + 0.018 * Math.cos(ph);
      const up = clamp(local / flee),
        back = clamp((local - 0.878) / 3.889);
      // A soft takeoff, then a long glide home. Cap the speed of rejoining
      // the group, particularly near the slower ends of the circuit.
      const ease = 0.149,
        ramp = Math.min(back, 1 - back) / ease;
      const rampArea = ramp < 1 ? ease * ramp * ramp * (1 - ramp / 3) : Math.min(back, 1 - back) - ease / 3;
      const duration = 1 - (2 * ease) / 3;
      const retreat = back < 0.5 ? rampArea / duration : 1 - rampArea / duration;
      const spread = up * up * up * (10 + up * (6 * up - 15)) - retreat;
      const delta =
        (30 * up * up * (1 - up) * (1 - up)) / flee - (ramp < 1 ? ramp * (2 - ramp) : 1) / (3.889 * duration);
      const drift = q * 3.521 + ph;
      const bx = x + Math.sin(q) * span + off + 0.029 * Math.sin(drift);
      const by = y + height + 0.055 * Math.sin(q * 3.4 + ph * 1.744);
      const bz = z + Math.sin(q * 2) * 0.46 + depth + 0.024 * Math.cos(drift);
      m.position.set(bx + sx * spread, by + sy * spread, bz + sz * spread);
      const dx = dq * (span * Math.cos(q) + 0.102109 * Math.cos(drift)) + sx * delta;
      const dz = dq * (0.92 * Math.cos(q * 2) - 0.084504 * Math.sin(drift)) + sz * delta;
      const dy = dq * 0.187 * Math.cos(q * 3.4 + ph * 1.744) + sy * delta;
      m.rotation.y = Math.atan2(dx, dz) + 0.037 * Math.cos(t * 3.124 + ph);
      m.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz) + 0.15);
      swim(t * speed + ph + spread * 4.38, Math.max(0, delta) * 0.566);
    }
  });
}
export function tidepool(root, updates) {
  const r = rng(937);
  shoreLife(root, r, west, 8.5, pi / 2, 14.3);
  shoreLife(root, r, west, north, 0, 16.25);
  const bed = live(root);
  bed.name = 'Benthic life';
  bed.userData.submerged = true;
  bed.userData.seabedObject = true;
  salvage(bed);
  const garden = [],
    kelp = [];
  for (let j = 0; j < 69; j++) {
    let x = r(-4.737, 11.354),
      z = r(-5.133, 11.448);
    if (x > 7.253 && z < 2.299) continue;
    if (x < -2.523 && z > 1.217 && z < 3.723) continue;
    if (x > -0.423 && x < 4.587 && z > 9.812) continue;
    (j % 2 ? garden : kelp).push([x, z, r(0.45, 1.397)]);
  }
  garden.push([-2.124, 11.427, 1.012], [4.733, 10.942, 0.895], [0.687, 9.679, 1.039], [8.438, 11.284, 0.967]);
  kelp.push([-0.706, 10.678, 1.23], [5.913, 11.481, 1.091], [3.771, 9.565, 1.273], [0.275, 8.573, 1.124]);
  meadow(root, r, garden);
  meadow(root, r, kelp, true);
  const weeds = [];
  for (let i = 0; i < 34; i++) {
    if (i < 19) weeds.push([r(-4.971, 7.943), -5.679, r(0.33, 1.027)]);
    else {
      let z = r(-5.272, 8.237);
      if (z < 1.48 || z > 3.88) weeds.push([-4.979, z, r(0.491, 1.2)]);
    }
  }
  meadow(root, r, weeds, true, true);
  littoral(bed);
  const schools = rng(3953540510);
  for (const [i, [x, y, z, n, span]] of waters.entries()) school(root, updates, x, y, z, schools, n, span, i);
  meadow(
    root,
    rng(866),
    [
      [2.84, 7.621, 1.163],
      [4.987, 8.274, 1.249],
      [1.226, 7.437, 1.276],
      [-0.817, 7.853, 1.313],
      [-3.608, 9.111, 0.936],
      [6.722, 10.257, 1.362],
      [10.25, 9.028, 1.318],
      [-3.263, -2.838, 1.174],
      [6.79, -4.253, 1.47],
    ],
    true
  );
  hermit(
    bed,
    root.children.filter((m) => m.name === 'Shoal fish'),
    updates
  );
}
