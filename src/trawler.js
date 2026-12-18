// The smaller dragger runs outside the harbour lights. Its wheelhouse has
// an aft work deck, a pair of divergent booms and a raised forecastle.
import { pi, group, art, text, path, box, rod, skin, ring, sag, cyl, ball, paint, sides } from './model.js';
import { tyre } from './fittings.js';
import { wheelhouse } from './wheelhouse.js';
export const fogColor = (c) => paint(c, 14, 0.998);
const steel = fogColor(0x315061),
  light = fogColor(0xfffce6),
  red = fogColor(0xb94c2b);
const teal = fogColor(0x24716e),
  zinc = fogColor(0x768e90);
const leadLight = fogColor(0x405c63);
const orange = fogColor(0xe87728);
export function dragger(parent, updates) {
  const p = parent;
  const stations = [
    [-2.736, 0.526, 0.749],
    [-2.311, 0.699, 0.705],
    [-1.476, 0.767, 0.673],
    [-0.709, 0.817, 0.653],
    [0.034, 0.814, 0.661],
    [0.853, 0.78, 0.694],
    [1.487, 0.694, 0.737],
    [1.996, 0.531, 0.806],
    [2.476, 0.293, 0.932],
    [2.93, 0.008, 1.067],
  ];
  const ends = [];
  for (let s of sides) {
    const line = (delta, b = 1, bottom = false) =>
      stations.map(([x, r, h]) => [
        x - (1 - delta + (bottom ? 0.32 : 0)) * 0.273 * Math.max(0, (x - 1.02) / 1.91) ** 2,
        h * delta + (bottom ? -0.353 : 0),
        s * b * r,
      ]);
    skin(p, steel, [line(0, 0.669, true), line(0.227, 0.907)]);
    skin(p, teal, [line(0.227, 0.907), line(0.364, 0.934)]);
    skin(p, light, [line(0.364, 0.934), line(0.904, 1.013)]);
    skin(p, steel, [line(0.904, 1.013), line(1, 1.006)]);
    skin(p, zinc, [line(0.8, 0), line(0.8, 1.001)]);
    register(p, s, line);
    ends.push([
      line(0, 0.669, true),
      line(0.227, 0.907),
      line(0.364, 0.934),
      line(0.904, 1.013),
      line(1, 1.006),
    ]);
    const rim = line(1, 1.006);
    for (let i = 0; i < rim.length - 1; i++) rod(p, teal, rim[i], rim[i + 1], 0.029);
    let last;
    for (let [x, r, y] of stations.slice(6)) {
      const post = [x, y + 0.283, s * r];
      rod(p, steel, [x, y, s * r], post, 0.014);
      if (last) rod(p, steel, last, post, 0.013);
      last = post;
    }
    for (let [x, r, h, yaw] of [
      [-0.534, 0.864, 0.655, -0.003],
      [0.269, 0.857, 0.675, 0.052],
      [1.076, 0.803, 0.729, 0.13],
    ]) {
      tyre(p, x, 0.412, s * r, s * yaw, 0.146);
      const base = [x, h + 0.013, s * (r - 0.052)];
      const hook = [x, 0.523, s * (r + 0.042)];
      rod(p, steel, base, hook, 0.014);
      rod(p, steel, [x, 0.503, s * (r - 0.04)], base, 0.011);
      ring(p, 0xd2b27a, x, 0.552, s * r, 0.057, 0.008, 0, pi / 2, 10, 5);
    }
    rod(p, zinc, [-0.677, 1.841, s * 0.548], [-0.642, 3.183, 0.112 * s], 0.019);
  }
  for (let j of [0, -1])
    skin(
      p,
      steel,
      ends[0].map((line, i) => [line.at(j), ends[1][i].at(j)])
    );
  rod(p, teal, ends[0][4][0], ends[1][4][0], 0.031);
  workDeck(p);
  // The pilot looks along local +X, while the inshore craft point along +Z.
  const cabin = group(p, 0.316, 0.273, 0, pi / 2);
  cabin.scale.set(0.831, 0.72, 0.845);
  wheelhouse(cabin, 0xd34f26, '潮路丸', 3, updates);
  for (const s of sides) {
    box(p, steel, 0.171, 1.948, s * 0.699, 1.748, 0.027, 0.029);
    for (let x of [-0.641, 0.174, 1.016]) box(p, steel, x, 1.903, s * 0.699, 0.026, 0.124, 0.032);
    box(p, teal, -0.501, 1.962, s * 0.568, 0.213, 0.169, 0.157, 0.025);
    box(p, zinc, -0.501, 2.043, s * 0.568, 0.213, 0.02, 0.157);
    cyl(p, s > 0 ? 0xc6462c : 0x42ad8d, -0.486, 2.096, 0.568 * s, 0.058, 0.105, 0.049, 16);
    cyl(p, leadLight, -0.486, 2.148, 0.568 * s, 0.052, 0.018);
  }
  rod(p, steel, [-0.64, 1.828, 0], [-0.64, 3.872, 0], 0.041, 0.024);
  rod(p, steel, [-1.123, 2.864, 0], [0.044, 2.864, 0], 0.031);
  rod(p, zinc, [0.068, 1.828, 0], [-0.642, 2.869, 0], 0.036);
  rod(p, steel, [0.616, 1.873, -0.441], [0.701, 3.114, -0.442], 0.012);
  rod(p, steel, [0.616, 1.873, 0.441], [0.767, 3.367, 0.442], 0.012);
  box(p, zinc, -0.633, 3.347, 0, 0.803, 0.096, 0.072);
  cyl(p, zinc, 0.234, 1.907, 0, 0.146, 0.089, 0.139, 18);
  cyl(p, light, 0.234, 2.073, 0, 0.176, 0.281, 0.156, 16);
  cyl(p, teal, 0.234, 2.179, 0, 0.17, 0.036, 0.169, 16);
  cyl(p, light, -0.639, 3.878, 0, 0.051, 0.12, 0.047);
  for (let x of [-1.106, 0.016]) ball(p, light, x, 2.913, 0, 0.094, 0.077, 0.062, 10);
  const pennant = paint(0xec4725, 98, 0.998);
  const fly = (side) =>
    Array.from({ length: 16 }, (_, i) => {
      const f = i / 15;
      return [-0.662 - 0.677 * f, 3.694 - 0.081 * f + side * 0.127 * (1 - 0.822 * f), f * 0.048];
    });
  skin(p, pennant, [fly(-1), fly(1)]);
  for (let s of sides) {
    cyl(p, zinc, -0.64, 3.694 + 0.118 * s, 0, 0.041, 0.029, 0.04);
    box(p, leadLight, -0.649, 2.977, 0.073 * s, 0.134, 0.217, 0.071, 0.012);
    rod(p, steel, [-0.647, 2.873, 0.115 * s], [-0.647, 3.319, 0.283 * s], 0.012);
  }
  const pane = art('dragger-glass', 2, 2, (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 2, 2);
  }).map;
  // Copy the pigment before applying the distant fog model. A few objects
  // share enamel and metal swatches with the other vessels.
  p.traverse((m) => {
    if (!m.isMesh) return;
    const ink = m.userData.ink;
    const window = ink.k === 5 || ink.k === 29 || ink.k === 30;
    m.userData.ink = {
      ...ink,
      k: ink.k === 98 ? 98 : 58,
      alpha: window ? 0.389 : 0.998,
      map: window ? pane : ink.map,
    };
  });
}

// Stern net, floats and twin drum winch. Keep the leads outside the
// sweep of the booms so the front pair of wires can run down to the drums.
function workDeck(p) {
  const lead = fogColor(0x162f39);
  const reel = fogColor(0x994635);
  box(p, steel, -1.512, 0.639, 0, 0.48, 0.195, 1.02, 0.028);
  rod(p, steel, [-1.506, 0.88, -0.528], [-1.506, 0.88, 0.528], 0.036);
  for (let s of sides) {
    box(p, teal, -1.499, 0.801, 0.406 * s, 0.245, 0.303, 0.056, 0.026);
    for (let z of [0.043, 0.359]) {
      cyl(p, reel, -1.506, 0.88, z * s, 0.193, 0.033, 0.193, 22).rotation.x = pi / 2;
      ring(p, steel, -1.506, 0.88, z * s, 0.187, 0.016, 0, 0, 22, 6);
    }
    for (let k = 0; k < 10; k++)
      ring(
        p,
        k % 3 === 0 ? 0xb26a2d : orange,
        -1.506,
        0.88,
        s * (0.073 + 0.0284 * k),
        0.121,
        0.017,
        0,
        0,
        19,
        5
      );
    rod(p, steel, [-0.792, 0.541, 0.489 * s], [-0.792, 1.604, 0.489 * s], 0.042);
    rod(p, steel, [-0.792, 1.604, 0.489 * s], [-0.619, 1.604, 0.489 * s], 0.042);
    box(p, zinc, -0.792, 1.43, 0.489 * s, 0.111, 0.096, 0.114, 0.014);
    box(p, light, -0.792, 1.61, 0.489 * s, 0.128, 0.072, 0.117, 0.019);
    const a = [-1.474, 0.584, 0.484 * s],
      b = [-2.151, 1.435, 0.644 * s],
      d = [-2.815, 2.261, 0.839 * s];
    rod(p, zinc, a, d, 0.042, 0.038, 12);
    rod(p, red, a, b, 0.067, 0.061, 12);
    rod(p, lead, [-2.102, 1.371, 0.632 * s], [-2.172, 1.463, 0.651 * s], 0.073);
    rod(p, orange, [-1.893, 1.102, 0.579 * s], [-1.935, 1.16, 0.593 * s], 0.068);
    rod(p, zinc, [-1.86, 0.563, 0.548 * s], [-2.041, 1.257, 0.617 * s], 0.029);
    box(p, teal, -1.863, 0.606, s * 0.552, 0.153, 0.21, 0.141, 0.018);
    rod(p, zinc, [-1.505, 0.751, 0.486 * s], [-1.505, 0.751, 0.664 * s], 0.073);
    ball(p, lead, -1.505, 0.751, 0.667 * s, 0.056, 0.056, 0.018, 10);
    sag(p, steel, d, [-0.634, 3.29, 0], 0.17, 0.012);
    sag(p, steel, [-2.863, 2.294, 0.849 * s], [-1.56, 0.993, 0.191 * s], 0.13, 0.011);
    const yoke = group(p, ...d);
    cyl(yoke, orange, 0, 0, 0, 0.077, 0.098, 0.077, 16).rotation.x = pi / 2;
    for (let j of sides) {
      ring(yoke, steel, 0, 0, 0.052 * j, 0.069, 0.012, 0, 0, 16, 6);
      ball(yoke, zinc, 0, 0, 0.051 * j, 0.032, 0.032, 0.017, 9);
    }
    sag(p, lead, [-2.868, 2.24, 0.837 * s], [-2.574, 0.811, 0.424 * s], 0.126, 0.013);
    for (let j = 0; j < 3; j++) {
      const x = -2.687 + 0.361 * j;
      const z = (0.512 + 0.067 * j) * s;
      rod(p, steel, [x, 0.673, z], [x, 0.973, z], 0.013);
      if (j < 2) rod(p, steel, [x, 0.973, z], [x + 0.361, 0.973, z + 0.067 * s], 0.013);
    }
    // Two marker floats, bound to the stern rail.
    ball(p, 0xb34420, -2.51, 0.894, 0.552 * s, 0.1, 0.123, 0.093);
    cyl(p, light, -2.51, 0.898, 0.552 * s, 0.102, 0.046, 0.098, 12);
    ring(p, lead, -2.51, 1.026, 0.552 * s, 0.022, 0.009, 0, 0, 10, 5);
    rod(p, steel, [-2.466, 0.973, 0.547 * s], [-2.51, 1.049, 0.552 * s], 0.009);
  }
  // Lobster-green net bunched on the transom. Its diamond mesh is
  // laid over three rounded humps, bound in with a float line.
  const loop = (i, k) => {
    const x = -2.584 + 0.606 * i;
    const z = (k - 0.5) * 0.83;
    const y = 0.744 + 0.163 * Math.sin(pi * i) * Math.cos(z * 2.87) + 0.037 * Math.sin(i * 5 * pi + 9 * z);
    return [x, y, z];
  };
  const rows = Array.from({ length: 18 }, (_, i) =>
    Array.from({ length: 12 }, (_, k) => loop(i / 17, k / 11))
  );
  skin(p, 0x216858, rows);
  box(p, 0x244d4b, -2.286, 0.651, 0, 0.608, 0.17, 0.818, 0.071);
  for (let row of rows) path(p, teal, row, 0.009, 12, 4);
  for (let s of sides)
    for (let j = 1; j <= 20; j++) {
      let pts = [];
      for (let k = 0; k <= 10; k++) {
        let a = (j - k) / 11;
        if (a >= 0 && a <= 1) pts.push(loop(a, s === 1 ? k / 10 : 1 - k / 10));
      }
      if (pts.length > 1) path(p, 0x769680, pts, 0.006, 9, 4);
    }
  for (let j = 0; j <= 6; j++) ball(p, j % 2 ? orange : light, ...loop(0.853, 0.06 + 0.145 * j), 0.041);
  // Inclined fore hatch and a small anchor windlass.
  const hatch = group(p, 1.429, 0.667, 0);
  hatch.rotation.z = 0.072;
  box(hatch, teal, 0, -0.009, 0, 0.526, 0.154, 0.776, 0.038);
  box(hatch, light, 0, 0.079, 0, 0.56, 0.062, 0.813, 0.027);
  box(hatch, zinc, 0, 0.119, 0, 0.406, 0.016, 0.671, 0.011);
  for (let s of sides) box(hatch, steel, -0.175, 0.11, 0.35 * s, 0.074, 0.039, 0.041);
  box(p, lead, 2.011, 0.738, 0, 0.36, 0.138, 0.43, 0.017);
  cyl(p, steel, 2.021, 0.836, 0, 0.11, 0.179, 0.115, 16);
  cyl(p, zinc, 2.021, 0.923, 0, 0.137, 0.061, 0.137, 16);
  cyl(p, lead, 2.021, 0.954, 0, 0.054, 0.028, 0.062, 12);
  sag(p, steel, [2.042, 0.914, 0], [2.803, 1.037, 0], 0.079, 0.014);
  rod(p, steel, [2.657, 0.832, 0], [2.657, 1.098, 0], 0.046);
  rod(p, light, [2.636, 1.096, -0.154], [2.636, 1.096, 0.154], 0.035);
}

// Keep the side numbers on the actual flare of the bow. The space between
// consecutive construction stations is not constant, so lettering follows
// the same station coordinates as the hull surface.
function register(p, s, line) {
  const numbers = art('offshore numbers', 1836, 136, (g, w, h) => {
    text(g, '潮 路 丸', 249, 51, 66, '#17384c', 265, 900);
    text(g, 'NG   34 - 072', 1412, 68, 66, '#17384c', 351, 900);
    for (let x of [177, 434, 698, 902, 1089, 1254]) {
      g.fillStyle = '#6e8381';
      g.fillRect(x - 19, 12, 38, 13);
      g.fillStyle = '#244b4f';
      g.fillRect(x - 16, 16, 32, 8);
    }
    for (let k = 0; k < 4; k++) {
      g.fillStyle = '#a7633c';
      g.fillRect(577 + k * 37, 11, 2, 12 + (k % 3) * 7);
      g.fillRect(899 + k * 39, 31, 1, 5 + (k % 3) * 9);
    }
  });
  const row = (delta, b) => {
    const set = line(delta, b);
    return s === 1 ? set : set.reverse();
  };
  skin(p, numbers, [row(0.364, 0.944), row(0.904, 1.023)]);
}
