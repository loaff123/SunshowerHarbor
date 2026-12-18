import {
  V,
  pi,
  tau,
  group,
  live,
  box,
  ball,
  cyl,
  rod,
  ring,
  path,
  sag,
  skin,
  revolve,
  metal,
  glow,
  waterdrop,
  art,
  label,
  text,
  white,
  brass,
  iron,
  sides,
  rng,
} from './model.js';
import { lifeRing, coil, cleat, bucket, fishBox } from './fittings.js';
import { fender } from './fenders.js';
import { wheelhouse } from './wheelhouse.js';
import { shipMotion } from './motion.js';
import { skiff } from './skiff.js';
import { manoeuvre, sternGear, telemetry } from './instruments.js';
import './light.js';

const chrome = metal(0xacc1bf),
  silver = metal(0xc7d4ce),
  navy = 0x264457,
  hullWhite = metal(0xfffdf2);
export const fleet = [
  { name: '第八 晴海丸', id: 'NG  08-127', x: 1.51, z: 4.33, angle: 1.247, scale: 1.137, c: 0x118e82 },
  { name: 'あおい丸', id: 'NG  21-032', x: -3.694, z: -2.75, angle: -0.055, scale: 1.05, c: 0x087eaa },
  { name: '汐 風 丸', id: 'NG  15-086', x: 2.0, z: -4.063, angle: 1.56, scale: 1.098, c: 0x265880 },
  { name: '小 夏', id: 'NG  17-251', x: -3.56, z: 6.647, angle: -0.101, scale: 0.892, c: 0xf46834 },
];
// Stations are [longitudinal distance, sheer half-breadth, sheer height].
// Each strake follows the same hull lines, including the curved boot stripe.
const stations = [
  [-2.36, 0.773, 0.692],
  [-2.25, 0.883, 0.671],
  [-1.74, 0.967, 0.654],
  [-1.14, 1.006, 0.637],
  [-0.38, 1.024, 0.628],
  [0.24, 1.017, 0.638],
  [0.89, 0.966, 0.659],
  [1.35, 0.872, 0.703],
  [1.79, 0.706, 0.772],
  [2.16, 0.488, 0.851],
  [2.47, 0.235, 0.932],
  [2.638, 0.017, 0.992],
];
function section(y, k = 1, sheer = 0, stretch = 1) {
  function side(s) {
    return stations.map(([z, w, h]) => [s * w * k, y + (h - 0.63) * sheer, z * stretch]);
  }
  return side(-1).concat(side(1).reverse());
}
// A single strip of wet enamel wraps both sides of the topsides and the
// transom. Keep the numbers and salt stains on the hull at grazing angles.
function topsides(p, b, i, lower, upper) {
  const seam = 3552,
    step = 160,
    n = lower.length;
  const u = Array.from({ length: n + 1 }, (_, j) =>
    j < 12 ? j * step : j < n ? seam - (n - 1 - j) * step : 4096
  );
  const bolts = [1.67, 2.593, 3.432, 4.193, 5.089];
  const finish = art('enamel-' + i, 4096, 184, (g, w, h) => {
    const r = rng(i + 684);
    g.fillStyle = '#fffdf2';
    g.fillRect(0, 0, w, h);
    // Wash and scattered chips below the gunwale. Each fastener has its own
    // shorter, narrower rust run, widening slightly at the head.
    function drip(x, y, length, width) {
      const tone = r.pick(['#a8582d', '#8c4c29', '#ae663c', '#b87845']);
      g.fillStyle = tone;
      for (let j = 0; j < 14; j++) {
        g.globalAlpha = r(0.06, 0.18);
        g.fillRect(x + r(-width, width), y + r(0, 4), r(0.72, 2), r(3, length + 4));
      }
      for (let j = 0; j < 45; j++) {
        const v = r();
        g.globalAlpha = r(0.16, 0.84) * (1 - v * 0.56);
        g.fillRect(x + r(-width, width) * (1 - v * 0.6), y + v * length, r(0.54, 3.1), r(1, 9));
      }
      g.globalAlpha = 1;
    }
    for (let s of sides) {
      const here = (at) => (s === -1 ? at * step : seam - at * step);
      for (let j = 0; j < 227; j++) {
        g.fillStyle = r.pick(['#965736', '#ad6e508a', '#da8c5067', '#d1b58cb0']);
        g.fillRect(here(r(1.36, 5.963)), r(-0.3, 12), r(0.9, 3.6), r(1, 7));
      }
      for (let j = 0; j < 5; j++) drip(here(r(2.22, 5.8)), 0, r(26, 129), r(3.6, 7));
      for (let j of bolts) drip(here(j), h * 0.34, r(11, 61), r(1.3, 4.6));
      text(g, b.id, here(7.415), h * 0.5, 83, '#213e4c', 268, 700);
    }
    text(
      g,
      b.name,
      seam + (w - seam) * (i === 3 ? 0.175 : 0.5),
      h * 0.468,
      i === 3 ? 52 : 63,
      '#244353',
      i === 3 ? 135 : 302,
      760
    );
  });
  finish.k = 1;
  const strip = skin(p, finish, [
    [...lower, lower[0]],
    [...upper, upper[0]],
  ]);
  const { uv, normal } = strip.geometry.attributes;
  for (let row of [0, 1]) {
    const start = (n + 1) * row,
      end = start + n;
    for (let j = 0; j <= n; j++) uv.setXY(start + j, u[j] / 4096, row);
    const joined = V()
      .fromBufferAttribute(normal, start)
      .add(V().fromBufferAttribute(normal, end))
      .normalize();
    normal.setXYZ(start, ...joined.toArray());
    normal.setXYZ(end, ...joined.toArray());
  }
  // Barycentric positions on each half of the actual triangulated planking.
  for (let side of sides)
    for (let at of bolts) {
      const k = side < 0 ? at : n - 1 - at,
        index = Math.floor(k);
      const tx = k - index,
        ty = 0.66,
        diag = Math.min(tx, ty);
      const hub = V()
        .addScaledVector(V(...lower[index]), 1 - Math.max(tx, ty))
        .addScaledVector(V(...lower[index + 1]), tx - diag)
        .addScaledVector(V(...upper[index]), ty - diag)
        .addScaledVector(V(...upper[index + 1]), diag);
      const q = group(p, ...hub.toArray());
      const axis = V()
        .fromBufferAttribute(normal, index)
        .lerp(V().fromBufferAttribute(normal, index + 1), tx)
        .normalize();
      q.quaternion.setFromUnitVectors(V(0, 1, 0), axis);
      cyl(q, metal(0x687471), 0, 0.001, 0, 0.023, 0.006, 0.022, 15);
      cyl(q, iron, 0, 0.0055, 0, 0.016, 0.006, 0.014, 6);
      ball(q, metal(0xd9e3d6), 0, 0.008, 0, 0.006, 0.002, 0.006, 7);
    }
}
function hull(p, b, i, updates) {
  const accent = metal(b.c);
  const bands = [
    [-0.498, 0.16, 0.07, 0.805],
    [-0.362, 0.47, 0.16, 0.849],
    [-0.26, 0.671, 0.21, 0.875],
    [-0.086, 0.832, 0.22, 0.914],
    [0.023, 0.871, 0.22, 0.935],
    [0.093, 0.895, 0.24, 0.941],
    [0.17, 0.927, 0.36, 0.95],
    [0.237, 0.945, 0.51, 0.957],
    [0.52, 0.997, 0.89, 0.991],
    [0.552, 1.006, 0.92, 0.994],
    [0.615, 1.008, 1, 1],
    [0.665, 1.015, 1, 1],
    [0.665, 0.903, 1, 0.957],
    [0.38, 0.866, 0.0, 0.925],
  ];
  const colors = [
    navy,
    0x263d47,
    0x244754,
    0x263e4b,
    hullWhite,
    accent,
    hullWhite,
    hullWhite,
    accent,
    iron,
    hullWhite,
    silver,
    0xd1dfd8,
  ];
  let prev = section(...bands[0]);
  for (let j = 0; j < colors.length; j++) {
    const next = section(...bands[j + 1]);
    if (j === 7) topsides(p, b, i, prev, next);
    else skin(p, colors[j], [prev, next], true);
    prev = next;
  }
  for (let row of [section(...bands[0]), section(...bands.at(-1))]) {
    const n = stations.length;
    skin(p, row[0][1] > 0.1 ? 0xccd8d3 : navy, [row.slice(0, n), row.slice(n).reverse()]);
  }
  box(p, iron, 0, -0.492, -0.086, 0.105, 0.123, 3.45, 0.016);
  if (i !== 3) sternGear(p, i, updates);
  for (let s of sides) {
    // Chrome bow rail, stanchions and fairleads.
    const rail = [];
    for (let k of [5, 6, 7, 8, 9, 10, 11]) {
      const [z, w, h] = stations[k];
      let x = s * w * 0.966;
      rail.push([x, h + 0.329, z * 0.986]);
      if ([5, 7, 8, 11].includes(k)) {
        rod(p, chrome, [x, h + 0.006, z * 0.986], [x, h + 0.33, z * 0.986], 0.016);
        cyl(p, silver, x, h + 0.047, z * 0.986, 0.038, 0.027, 0.033);
      }
    }
    path(p, chrome, rail, 0.022, 18);
    path(
      p,
      silver,
      rail.map(([x, y, z]) => [x, y - 0.145, z]),
      0.01,
      18
    );
    for (let k of [1, 3]) {
      const [z, w, h] = stations[k];
      rod(p, chrome, [s * w * 0.955, h, z * 0.98], [s * w * 0.955, h + 0.32, z * 0.98], 0.018);
      if (k === 3 || s !== (i % 2 ? -1 : 1)) cleat(p, s * w * 0.94, h + 0.03, z + 0.205, s * 0.053, 0.76);
    }
    path(
      p,
      chrome,
      [
        [s * 0.963, 0.951, -1.118],
        [s * 0.93, 0.968, -1.74],
        [s * 0.851, 0.991, -2.21],
        [s * 0.674, 1.002, -2.29],
        [s * 0.32, 1.003, -2.29],
      ],
      0.019
    );
    for (const z of [-1.55, 0.814]) fender(p, updates, s, z, i === 1 && s < 0 && z > 0);
  }
  // Raised bow locker, drain and a small windlass.
  box(p, 0xbac7c1, 0, 0.488, 1.52, 1.089, 0.224, 0.897, 0.054);
  box(p, hullWhite, 0, 0.619, 1.524, 1.114, 0.064, 0.921, 0.026);
  for (const s of sides) box(p, chrome, s * 0.331, 0.661, 1.105, 0.169, 0.035, 0.079, 0.006);
  box(p, silver, 0, 0.677, 2.178, 0.327, 0.148, 0.332, 0.038);
  cyl(p, navy, 0, 0.809, 2.214, 0.108, 0.177, 0.097);
  cyl(p, chrome, 0, 0.913, 2.214, 0.134, 0.049);
  if (i === 0 || i === 2) {
    const spare = lifeRing(p, 0.051, 0.736, 1.55, 0, 0.313, b.name);
    spare.rotation.x = -pi / 2;
    spare.rotation.z = -0.186;
    coil(p, -0.238, 0.389, 0.946, 0.153, 3, 0xe88c44);
  } else coil(p, 0.015, 0.664, 1.59, 0.31, 4, 0xfe8035);
  cleat(p, i % 2 ? 0.536 : -0.536, 0.862, 2.059, i % 2 ? -0.493 : 0.493, 0.97);
  box(p, chrome, 0, 1.291, 2.593, 0.086, 0.046, 0.09, 0.01);
}

// The moulded margin has breaks aft where the water drains out. Fasteners,
// clamps and cable glands are kept below the little stainless handrails.
function rigging(a, radar, m, color, i) {
  const seal = metal(0x3d555e),
    chrome = metal(0xa9bbbe),
    white = metal(0xfffbed);
  for (let s of sides) {
    const rim = [
      [s * 0.636, 0.012, -1.164],
      [s * 0.777, 0.012, -1.164],
      [s * 0.812, 0.012, -1.117],
      [s * 0.812, 0.012, 0.781],
      [s * 0.78, 0.012, 0.873],
      [s * 0.702, 0.012, 0.894],
      [0, 0.012, 0.894],
    ];
    path(a, color, rim, 0.014, 42, 6);
    path(
      a,
      silver,
      rim.map(([x, y, z]) => [x * 1.061, y - 0.039, z * 1.065]),
      0.009,
      38,
      6
    );
    for (let j = 0; j < 7; j++) {
      const z = -1.084 + 0.314 * j;
      cyl(a, chrome, s * 0.812, 0.024, z, 0.012, 0.006, 0.011, 8);
    }
    for (let z of [-1.024, -0.204]) {
      cyl(a, seal, s * 0.683, 0.009, z, 0.037, 0.008, 0.036, 12);
      cyl(a, silver, s * 0.683, 0.014, z, 0.031, 0.01, 0.029, 12);
    }
    cyl(a, iron, s * 0.729, 0.011, 0.667, 0.068, 0.013, 0.068, 20);
    cyl(a, chrome, s * 0.729, 0.076, 0.667, 0.042, 0.014, 0.042, 12);
    ring(a, silver, s * 0.729, 0.136, 0.667, 0.041, 0.006, pi / 2, 0, 16, 5);
    for (let q of sides) {
      cyl(m, seal, s * 0.101, 0.091, q * 0.09, 0.017, 0.012, 0.017, 6);
      cyl(m, silver, s * 0.101, 0.097, q * 0.09, 0.01, 0.007, 0.01, 6);
      rod(m, chrome, [s * 0.347, 0.762, q * 0.019], [s * 0.347, 0.716, q * 0.019], 0.006);
    }
    cyl(m, iron, s * 0.328, 0.828, 0, 0.018, 0.061, 0.017, 8);
    for (let j = 0; j < 3; j++)
      ring(m, chrome, s * 0.328, 0.819 + j * 0.014, 0, 0.017, 0.003, pi / 2, 0, 13, 5);
    cyl(m, seal, s * 0.326, 0.02, -0.421, 0.049, 0.027, 0.043, 12);
    cyl(m, chrome, s * 0.326, 0.037, -0.421, 0.033, 0.011, 0.029, 14);
  }
  ring(m, chrome, 0, 0.105, 0, 0.052, 0.008, pi / 2);
  ring(m, iron, 0, 0.428, 0, 0.049, 0.006, pi / 2);
  path(
    m,
    iron,
    [
      [0.061, 0.713, -0.007],
      [0.046, 0.673, -0.042],
      [0.011, 0.491, -0.052],
      [0.029, 0.226, -0.041],
      [0.059, 0.131, -0.048],
      [0.065, 0.093, -0.054],
    ],
    0.008,
    17,
    6
  );
  for (let y of [0.173, 0.453, 0.614, 0.882]) cyl(m, chrome, 0, y, 0, 0.053, 0.016, 0.053, 16);
  // Supply and return on the back of the radar pedestal.
  path(
    a,
    iron,
    [
      [0.28, 0.049, 0.089],
      [0.265, 0.028, -0.07],
      [0.138, 0.018, -0.142],
      [-0.209, 0.018, -0.19],
      [-0.25, 0.049, -0.266],
      [-0.25, 0.049, -0.426],
    ],
    0.011,
    21,
    6
  );
  for (let x of [0.09, -0.109])
    box(a, chrome, x, 0.021, -0.164 + (x - 0.09) * 0.119, 0.026, 0.027, 0.058, 0.004);
  ring(radar, iron, 0, 0.011, 0, 0.237, 0.009, pi / 2, 0, 32, 5);
  for (let j = 0; j < 12; j++) {
    const f = group(radar, 0, 0, 0, (j * tau) / 12);
    rod(f, chrome, [0, 0.053, 0.229], [0, 0.053, 0.25], 0.009, 0.009, 6);
    ball(f, seal, 0, 0.208, 0.255, 0.005);
  }
  // A short trumpet horn, gasket, throat and rolled brass lip.
  const h = group(a, -0.413, 0.105, 0.366, i * 0.14 - 0.074);
  box(h, iron, 0, -0.087, -0.066, 0.171, 0.027, 0.138, 0.009);
  for (let s of sides) {
    box(h, chrome, s * 0.046, -0.053, -0.078, 0.018, 0.093, 0.099, 0.005);
    cyl(h, silver, s * 0.069, -0.072, -0.044, 0.01, 0.011, 0.01, 7);
  }
  rod(h, seal, [0, 0, -0.19], [0, 0, -0.077], 0.042, 0.06, 16);
  revolve(
    h,
    white,
    0,
    0,
    0,
    [
      [0.051, -0.093],
      [0.041, 0.043],
      [0.051, 0.092],
      [0.081, 0.147],
      [0.087, 0.163],
    ],
    24
  ).rotation.x = pi / 2;
  ring(h, chrome, 0, 0, 0.162, 0.084, 0.009);
  rod(h, 0x6f7f81, [0, 0, 0.057], [0, 0, 0.16], 0.033, 0.078, 20);
  rod(h, iron, [0, 0, 0.157], [0, 0, 0.161], 0.045, 0.051, 20);
  rod(h, silver, [0, 0, 0.151], [0, 0, 0.181], 0.017, 0.008, 12);
  // Beaded drops across the roof read as short strokes at a distance.
  const rain = rng(3941 + i);
  for (let j = 0; j < 54; j++) {
    const x = rain(-0.755, 0.755),
      z = rain(-1.103, 0.819);
    const r = rain(0.005, 0.014);
    if (Math.hypot(x - 0.286, z - 0.303) < 0.269) continue;
    ball(a, waterdrop, x, 0.009, z, r, 0.445 * r, 1.53 * r, 7);
  }
}
function aerial(p, b, i, updates) {
  const a = group(p, 0, 2.226, -0.04);
  const color = metal(b.c);
  // Radar dome, seam and small brass roof fittings
  const radar = group(a, 0.286, 0.004, 0.303);
  cyl(radar, chrome, 0, 0.038, 0, 0.233, 0.076, 0.244, 32);
  revolve(
    radar,
    hullWhite,
    0,
    0.07,
    0,
    [
      [0.25, 0],
      [0.267, 0.025],
      [0.265, 0.141],
      [0.248, 0.183],
      [0.198, 0.208],
      [0.083, 0.225],
      [0, 0.226],
    ],
    32
  );
  ring(radar, 0x789295, 0, 0.14, 0, 0.266, 0.009, pi / 2, 0, 36);
  label(radar, 'SEAFINDER', null, '#477888', 0, 0.183, 0.267, 0.229, 0.052);
  for (const s of sides) {
    cyl(a, chrome, s * 0.729, 0.033, 0.667, 0.056, 0.065);
    cyl(a, glow(s > 0 ? 0xff5b24 : 0x45e18b), s * 0.729, 0.099, 0.667, 0.037, 0.091, 0.035);
    cyl(a, brass, s * 0.729, 0.148, 0.667, 0.048, 0.015);
    rod(a, chrome, [s * 0.683, 0.006, -1.027], [s * 0.683, 0.066, -1.028], 0.018);
    rod(a, chrome, [s * 0.683, 0.006, -0.204], [s * 0.683, 0.066, -0.203], 0.018);
    rod(a, chrome, [s * 0.683, 0.063, -1.04], [s * 0.683, 0.063, -0.19], 0.016);
  }
  const m = group(a, -0.227, 0, -0.516);
  box(m, chrome, 0, 0.043, 0, 0.278, 0.086, 0.243, 0.012);
  cyl(m, silver, 0, 0.466, 0, 0.052, 0.921, 0.039);
  for (const s of sides) rod(m, chrome, [s * 0.326, 0, -0.421], [0, 0.493, 0], 0.019);
  box(m, chrome, 0, 0.712, 0, 0.761, 0.041, 0.055, 0.012);
  for (const s of sides) {
    cyl(m, brass, s * 0.328, 0.762, 0, 0.033, 0.089);
    cyl(
      m,
      s === 1 ? iron : chrome,
      s * 0.328,
      0.805 + (s === 1 ? 0.372 : 0.24),
      0,
      0.01,
      s === 1 ? 0.744 : 0.48,
      0.006,
      7
    );
    ball(m, 0xd87b38, s * 0.328, s === 1 ? 1.554 : 1.287, 0, 0.013, 0.022, 0.013, 8);
  }
  cyl(m, iron, 0, 0.936, 0, 0.081, 0.055);
  cyl(m, glow(0xffe9b1), 0, 1.013, 0, 0.058, 0.107, 0.056);
  cyl(m, color, 0, 1.085, 0, 0.071, 0.032);
  if (i !== 1) {
    box(m, hullWhite, 0, 0.555, 0.091, 0.73, 0.099, 0.138, 0.024);
    label(m, 'NAGI', null, '#305d69', 0, 0.553, 0.164, 0.218, 0.081);
  } else {
    rod(m, silver, [0.08, 0, 0.253], [0.135, 1.324, 0.066], 0.014);
    sag(m, iron, [0.131, 1.25, 0.075], [0.56, 0.075, -0.497], 0.15, 0.005);
  }
  rigging(a, radar, m, color, i);
  // Slatted shade, open aft deck and fishing rod holders
  for (const s of sides) {
    rod(p, chrome, [s * 0.805, 0.449, -2.14], [s * 0.805, 2.083, -2.14], 0.027);
    rod(p, chrome, [s * 0.805, 1.619, -2.14], [s * 0.805, 2.094, -1.68], 0.019);
    rod(p, chrome, [s * 0.805, 2.082, -2.223], [s * 0.805, 2.151, -1.086], 0.031);
    box(p, chrome, s * 0.8, 0.943, -1.803, 0.126, 0.046, 0.508, 0.009);
    for (let j = 0; j < 3; j++) {
      const z = -1.986 + j * 0.166;
      cyl(p, chrome, s * 0.789, 0.979, z, 0.046, 0.162, 0.046, 12, true);
      cyl(p, iron, s * 0.789, 1.041, z, 0.037, 0.016);
    }
  }
  const g = group(p, 0, 2.143, -1.726);
  g.rotation.x = -0.061;
  box(g, chrome, 0, -0.052, -0.529, 1.74, 0.059, 0.055);
  for (let j = 0; j < 9; j++) {
    box(
      g,
      j % 2 ? color : metal([0x289884, 0x278fb2, 0x4a718c][i]),
      0,
      0,
      (j - 4) * 0.115,
      1.759,
      0.055,
      0.106,
      0.012
    );
    box(g, silver, 0, -0.014, (j - 4) * 0.115 + 0.054, 1.74, 0.011, 0.015);
  }
  bucket(p, -0.534, 0.386, -1.906, i === 2 ? 0xd6802c : 0x268baa, 1, updates);
  fishBox(p, 0.239, 0.391, -1.873, i === 1, 0.056, 1);
  coil(p, 0.363, 0.39, -1.381, 0.167, 3);
}
export function boats(scene, root, updates) {
  const vessels = [];
  updates.push(manoeuvre);
  for (const [i, b] of fleet.entries()) {
    const p = live(root, b.x, 0, b.z, b.angle);
    p.scale.setScalar(b.scale);
    p.rotation.order = 'YXZ';
    p.name = b.name;
    updates.push((t) => shipMotion(p, b, i, t));
    hull(p, b, i, updates);
    if (i === 3) skiff(p, b, updates);
    else {
      wheelhouse(p, b.c, b.name, i, updates);
      aerial(p, b, i, updates);
      updates.push(() => telemetry(p, i));
    }
    vessels.push(p);
  }
  return vessels;
}
