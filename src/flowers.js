// Summer hydrangeas and small seaside daisies. The florets share cupped
// geometry. Each is pointed along the local normal of a flattened head.
import {
  V,
  smooth,
  path,
  pi,
  tau,
  group,
  rod,
  ball,
  part,
  paint,
  geometry,
  skin,
  box,
  rock,
  leaf,
  waterdrop,
  rng,
} from './model.js';
const stem = 0x426b35;
function corolla(count, width) {
  const points = [],
    uv = [],
    tri = [];
  for (let j = 0; j < count; j++) {
    const angle = (j * tau) / count,
      dx = Math.sin(angle),
      dy = Math.cos(angle),
      l = 0.936 + 0.063 * Math.sin(j * 8.132);
    const index = points.length;
    function point(x, y, z) {
      const u = width * x,
        v = y * l;
      points.push([dx * v + dy * u, dy * v - dx * u, z + 0.043 * Math.cos(angle * 2) * y]);
      uv.push([x * 0.5 + 0.5, y]);
    }
    // The crease is shallow and the upper edge just a little wavy.
    point(0, 0.05, 0);
    point(-0.577, 0.37, 0.083);
    point(-1, 0.637, 0.175);
    point(-0.75, 0.879, 0.19);
    point(-0.23, 1, 0.28);
    point(0.58, 0.94, 0.18);
    point(0.951, 0.69, 0.209);
    point(0.81, 0.493, 0.169);
    point(0.426, 0.291, 0.073);
    point(0, 0.534, 0.056);
    for (let k = 0; k < 9; k++) tri.push(index + 9, index + k, index + ((k + 1) % 9));
  }
  return geometry(points, tri, uv);
}
const sepal = corolla(4, 0.518),
  aster = corolla(10, 0.258),
  forward = V(0, 0, 1);

function rosette(p, r) {
  // Opposite pairs, a folded central rib and a slightly toothed margin.
  const palette = [0x34734f, 0x41834e, 0x629742, 0x709e40, 0x4b934f];
  for (let j = 0; j < 10; j++) {
    const c = paint(palette[j % 5], 40);
    const a = group(p, 0, 0.053 + j * 0.025, 0, (j >> 1) * 1.703 + j * pi + r(-0.21, 0.21));
    a.rotation.order = 'YXZ';
    a.rotation.x = r(-0.222, 0.152) + 0.26 - 0.058 * j;
    a.rotation.z = r(-0.219, 0.218);
    const len = r(0.165, 0.249),
      w = len * r(0.298, 0.413);
    const rows = [];
    for (let n = 0; n <= 14; n++) {
      const u = n / 14;
      const radius = Math.pow(Math.sin(pi * Math.pow(u, 0.863)), 0.786) * (n % 2 ? 0.91 : 1);
      const bend = 0.079 * Math.sin(u * pi * 0.935);
      rows.push(
        [-1, 0, 1].map((s) => [
          w * s * radius,
          bend + Math.abs(s) * radius * 0.021 + 0.006 * s * u,
          u * len + Math.abs(s) * 0.004 * (n % 2 ? 1 : -1),
        ])
      );
    }
    skin(a, c, rows);
    if (j % 3 === 1) {
      const [, y, z] = rows[7][1];
      ball(a, waterdrop, 0, y + 0.004, z, 0.008, 0.006, 0.011, 8);
    }
  }
}

export function hydrangea(parent, x, y, z, k, yaw, hue) {
  const f = group(parent, x, y, z, yaw);
  f.scale.setScalar(k);
  const r = rng(Math.floor(81311 + yaw * 917));
  rod(f, stem, [0, -0.016, 0], [0, 0.405, 0], 0.016, 0.009);
  rosette(f, r);
  ball(f, hue[0], 0, 0.442, 0, 0.137, 0.111, 0.137, 14);
  const n = 46;
  for (let j = 0; j < n; j++) {
    const a = j * 2.399963,
      q = ((j + 0.5) / n) * 1.594 - 0.594,
      u = Math.sqrt(1 - q * q);
    const v = u * Math.cos(a),
      w = u * Math.sin(a),
      rad = r(0.143, 0.16);
    const centre = V(rad * v, 0.441 + q * (rad - 0.024), rad * w);
    const normal = V(v, q * 1.102, w).normalize();
    const size = r(0.038, 0.054);
    const index = q < -0.222 ? 0 : q > 0.606 || (q > 0.191 && r() > 0.729) ? 2 : 1;
    const g = group(f, ...centre.toArray());
    g.quaternion.setFromUnitVectors(forward, normal);
    g.rotateZ(r(-pi, pi));
    part(g, paint(hue[index], 39), sepal, 0, 0, 0, size, size, size);
    ball(g, j % 4 ? 0xfff5b9 : 0xe6eefe, 0, 0, 0.006, 0.007, 0.007, 0.005, 6);
    ball(g, hue[0], 0, 0, -0.012, 0.027, 0.027, 0.017, 6);
  }
}

export function seasideDaisy(parent, x, h, z, k, c, phi) {
  const p = group(parent, x, h, z, phi);
  rod(p, stem, [0, -0.016, 0], [0.051, 0.294, 0], 0.007, 0.004, 7);
  for (let j = 0; j < 5; j++) {
    const g = group(p, (0.051 * (0.074 + j * 0.03)) / 0.294, 0.074 + j * 0.03, 0, 2.401 * j);
    const w = 0.024,
      tip = 0.15;
    skin(g, leaf(j % 2 ? 0x668d33 : 0x338158), [
      [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      [
        [-w, 0.074, 0.053],
        [0, 0.092, 0.051],
        [w, 0.077, 0.055],
      ],
      [
        [-0.012, 0.093, 0.096],
        [0, 0.112, 0.094],
        [0.009, 0.099, 0.092],
      ],
      [
        [0, 0.135, tip],
        [0, 0.135, tip],
        [0, 0.135, tip],
      ],
    ]);
  }
  const a = group(p, 0.051, 0.294, 0);
  a.rotation.set(-0.847 - 0.44 * Math.cos(2.8 * phi), 0.256, phi);
  part(a, paint(c, 39), aster, 0, 0, 0, k, k, k);
  ball(a, 0xe8a634, 0, 0, 0.006, k * 0.247, k * 0.247, k * 0.156, 10);
  for (let j = 0; j < 6; j++)
    ball(
      a,
      0xffdb51,
      0.014 * Math.sin((j * pi) / 3),
      0.014 * Math.cos((j * pi) / 3),
      0.012,
      0.004,
      0.004,
      0.005,
      6
    );
}

// A low edging where the stone path meets the quay keeps roots in soil.
export function bank(p, h) {
  const a = group(p, -9.216, h, -2.176),
    r = rng(81491);
  box(a, rock(0x6f733e), 0, 0.064, 0, 4.91, 0.135, 1.462, 0.024);
  for (let j = 0; j < 12; j++) {
    const x = (j - 5.5) * 0.414;
    box(a, rock(r.pick([0x9d9891, 0x858c79, 0x9aa598])), x, 0.085, 0.732, 0.408, 0.178, 0.116, 0.017);
  }
  for (let s of [-1, 1])
    for (let j = 0; j < 3; j++)
      box(a, rock(0xa7aaa1), 2.428 * s, 0.082, 0.457 - 0.459 * j, 0.121, 0.174, 0.453, 0.018);
  for (let j = 0; j < 72; j++) {
    const x = r(-2.34, 2.31),
      z = r(0.086, 0.645),
      height = r(0.073, 0.169);
    const g = group(a, x, 0.123, z, r(0, 6.28));
    for (let j = 0; j < 5; j++) {
      const u = group(g, 0, 0, 0, 2.397 * j);
      const d = r(0.039, 0.114);
      const c = leaf(r.pick([0x57862d, 0x5e993e, 0x88af49, 0x91bd3d]));
      skin(u, c, [
        [
          [-0.009, 0, 0],
          [0.007, 0, 0],
        ],
        [
          [-0.016, 0.763 * height, d * 0.51],
          [0.019, 0.694 * height, d * 0.5],
        ],
        [
          [0, height, d],
          [0.002, height, d],
        ],
      ]);
    }
  }
}

// A trellis fills the tapering gap behind the tatami room. All roots are
// at the wide end. The tendrils fan out only above the projecting sills.
function vineLeaf(p, r, a, side, compact) {
  const [x, y, z] = a;
  const len = r(0.076, 0.14);
  const root = [x + side * r(0.017, 0.047), y + 0.01, compact ? -0.012 : 0.016];
  rod(p, 0x588239, a, root, 0.003, 0.0021, 6);
  const g = group(p, ...root, r(-0.094, 0.094));
  g.rotation.z = side * r(0.47, 1.91);
  g.rotation.x = r(0.002, 0.104);
  const rows = [];
  for (let [u, w] of [
    [0.0, 0.06],
    [0.046, 0.34],
    [0.133, 0.443],
    [0.24, 0.494],
    [0.4, 0.412],
    [0.57, 0.283],
    [0.76, 0.168],
    [0.912, 0.079],
    [1, 0],
  ]) {
    rows.push(
      [-1, -0.52, 0, 0.52, 1].map((k) => [
        k * w * len,
        (Math.abs(k) * w * (0.796 - u * 0.85) - u) * len,
        len * (0.104 * Math.sin(pi * u) + 0.097 * Math.abs(k) * w),
      ])
    );
  }
  skin(g, paint(r.pick([0x397954, 0x609939, 0x4b883e, 0x699f4c, 0x368457, 0x7dab4b]), 40), rows);
  if (r() < 0.141) ball(g, waterdrop, 0, -0.81 * len, 0.073 * len, 0.004, 0.006, 0.003, 7);
}

function trumpet(p, r, a, side, colour, small) {
  const [x, y, z] = a;
  const direction = side * r(0.084, 0.406);
  const neck = [x + side * r(0.044, 0.086), y + 0.022, small ? 0.013 : 0.049];
  path(p, 0x699143, [a, [x + side * 0.04, y + 0.027, z + 0.013], neck], 0.0029, 9, 5);
  const g = group(p, ...neck, direction);
  g.rotation.x = r(-0.254, 0.031);
  g.rotation.z = r(-0.7, 0.72);
  const k = (small ? 0.038 : 0.062) * r(0.883, 1.144);
  g.scale.setScalar(k);
  const sections = [];
  const bud = r() > 0.856;
  for (let [radius, h] of [
    [0.083, 0],
    [0.122, 0.257],
    [0.24, 0.558],
    [0.47, 0.801],
    [0.73, 0.913],
    [0.966, 0.956],
    [1, 0.953],
  ]) {
    const layer = [];
    for (let i = 0; i <= 40; i++) {
      const t = (tau * i) / 40;
      const lip = Math.cos(5 * t + 0.273 * h);
      const furrow = 1 + 0.068 * lip + 0.022 * Math.sin(11 * t);
      const rad = radius * (bud ? 0.45 - 0.237 * radius : furrow);
      layer.push([
        Math.cos(t) * rad,
        Math.sin(t) * rad,
        h + radius * radius * (0.068 * lip + 0.02 * Math.sin(15 * t)),
      ]);
    }
    sections.push(layer);
  }
  skin(g, paint(colour, 99), sections);
  for (let j = 0; j < 5; j++) {
    const t = (j * tau) / 5;
    rod(g, 0x6c9f3f, [0, 0, -0.064], [0.184 * Math.cos(t), 0.184 * Math.sin(t), 0.394], 0.07, 0.008, 5);
  }
  if (!bud) {
    ball(g, 0xfff6dd, 0, 0, 0.468, 0.196, 0.195, 0.17, 10);
    ball(g, 0xffce66, 0, 0, 0.638, 0.074, 0.064, 0.111, 8);
  }
}

export function morningGlories(a) {
  const r = rng(7458),
    vine = 0x508142;
  const p = group(a, 0, 2.744, -7.125);
  box(p, 0xad5f40, -10.014, 0.068, 0.035, 1.345, 0.135, 0.118, 0.014);
  box(p, 0xdd875c, -10.014, 0.132, 0.035, 1.369, 0.037, 0.126, 0.008);
  box(p, 0x493830, -10.014, 0.151, 0.035, 1.32, 0.008, 0.114);
  const bamboo = 0xac9254;
  for (let [x, h] of [
    [-10.611, 1.224],
    [-10.032, 1.211],
    [-9.433, 1.232],
  ]) {
    rod(p, bamboo, [x, 0.126, -0.008], [x, h, -0.008], 0.011, 0.0093);
    for (let j = 0.251; j < 1.122; j += 0.137)
      rod(p, 0x806839, [x, j, -0.008], [x, j + 0.009, -0.008], 0.012);
  }
  for (let y of [0.584, 1.157]) {
    rod(p, bamboo, [-10.678, y, 0.011], [-8.712, y, 0.011], 0.009);
    for (let x of [-10.61, -10.032, -9.433, -8.748]) {
      rod(p, 0x574a36, [x, y, -0.09], [x, y, 0.024], 0.005);
      for (let k of [-1, 1])
        rod(p, 0x97754a, [x - 0.012, y - 0.013 * k, 0.018], [x + 0.015, y + 0.015 * k, 0.018], 0.004);
    }
  }
  const roots = [-10.577, -10.421, -10.263, -10.051, -9.869, -9.684, -9.571, -9.396];
  const shoots = [-10.551, -10.319, -10.061, -9.836, -9.516, -9.341, -9.045, -8.791];
  for (let i = 0; i < 8; i++) {
    const height = [1.147, 1.209, 0.971, 1.113, 1.164, 0.922, 1.208, 1.046][i];
    const compact = i >= 6;
    const shape = (u) => {
      const t = u * 23.53 + i * 2.81;
      const x = roots[i] + (shoots[i] - roots[i]) * (compact ? smooth(0.289, 0.921, u) : u);
      return [
        x + 0.019 * Math.cos(t) + 0.029 * Math.sin(0.381 * t),
        0.143 + (height - 0.143) * u,
        compact ? -0.01 + 0.011 * Math.sin(t) : 0.007 + 0.014 * Math.sin(t),
      ];
    };
    const foot = shape(0),
      tip = shape(1);
    rod(p, 0x968863, [foot[0], 0.139, 0.005], [tip[0], 1.158, 0.003], 0.0027);
    path(
      p,
      vine,
      Array.from({ length: 48 }, (_, j) => shape(j / 47)),
      0.0034,
      56,
      5
    );
    const colour = [0x5875e4, 0xb356a9, 0x7f58dc, 0x6978e6, 0x6960ce, 0xd375a7, 0x486ad1, 0x6358c9][i];
    for (let j = 0; j < 11; j++) {
      const u = (j + 0.47) / 11;
      const a = shape(u);
      const side = (j + i) % 2 ? 1 : -1;
      if (a[1] > 0.414 && a[1] < 0.662) continue;
      vineLeaf(p, r, a, side, compact);
    }
    // Stagger the blooms across the three panes. At the narrow end of
    // the ledge the final two vines use smaller, shallower flowers.
    const buds = [
      [
        [0.588, 1],
        [0.942, 1],
      ],
      [[0.707, 1]],
      [[0.774, 1]],
      [[0.693, 1]],
      [[0.727, 1]],
      [[0.767, -1]],
      [[0.738, 1]],
      [[0.851, -1]],
    ];
    const petals = rng(3875 + i * 23);
    for (let [u, s] of buds[i]) trumpet(p, petals, shape(u), s, colour, compact);
  }
}
