// Perennial ground cover, on the sloping bank and on the narrow strips of
// ground where the terraced houses meet the coping stones.
import { pi, group, part, geometry, path, skin, box, leaf, paint, rock, rng, smooth } from './model.js';
import { seasideDaisy } from './flowers.js';

const blades = [0x377452, 0x487b42, 0x7ba63a, 0x88b638, 0x4d923e, 0x659539];
const bracken = [0x538739, 0x518b46, 0x6b9445, 0x75b844, 0x7eb833];
export const turf = paint(0x8faa47, 55);

function grassBlade(bend) {
  const pts = [],
    faces = [],
    uv = [];
  for (let i = 0; i <= 4; i++) {
    const u = i / 4,
      h = u - 0.409 * bend * u * u;
    const w = Math.pow(Math.max(0, 1 - u * u), 1.4);
    for (let s of [-1, 1]) {
      pts.push([s * w + 0.3 * Math.sin(u * 3.74), h, bend * u * u + 0.065 * u]);
      uv.push([0.5 + 0.5 * s, u]);
    }
    if (i > 0) faces.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
  }
  return geometry(pts, faces, uv);
}
const leaves = [0.224, 0.459, 0.793, 1.05].map((ground) => grassBlade(ground));
function tuft(p, x, y, z, scale, r) {
  for (let j = 0; j < 8; j++) {
    const a = j * 2.3963 + scale * 117.41;
    const radius = scale * r(0.04, 0.163),
      k = scale * r(0.671, 1.18);
    const blade = part(
      p,
      paint(r.pick(blades), 41),
      leaves[j % 4],
      x + radius * Math.sin(a),
      y - 0.018,
      z + radius * Math.cos(a),
      scale * 0.077,
      k,
      k
    );
    blade.rotation.y = a;
  }
}
function fernLeaf(seed) {
  const r = rng(seed),
    pts = [],
    uv = [],
    face = [];
  // The side leaflets overlap at the base but taper separately at the end.
  for (let j = 0; j < 11; j++)
    for (let s of [-1, 1]) {
      const start = pts.length,
        k = 0.09 + j * 0.075,
        spread = 0.184 * Math.pow(Math.sin(pi * k), 0.77) * r(0.81, 1.144);
      const len = r(0.087, 0.136);
      function point(i, t, h) {
        const v = k + i,
          u = spread * t;
        pts.push([s * u, 0.244 * Math.sin(v * pi) + v * (0.61 - v * 0.362) + h - u * 0.47, v]);
        uv.push([t, v * 0.63 + t * 0.37]);
      }
      point(0, 0, 0);
      point(0.019, 0.54, 0.021);
      point(0.055, 1, 0.017);
      point(len, 0.884, 0.002);
      point(0.087, 0.51, 0.017);
      point(0.061, 0, 0);
      for (let i = 0; i < 4; i++) face.push(start, start + 1 + i, start + 2 + i);
    }
  return geometry(pts, face, uv);
}
const fans = [fernLeaf(35), fernLeaf(669)];
function fern(p, r, x, y, z, size) {
  const base = group(p, x, y - 0.017, z);
  for (let i = 0; i < 7; i++) {
    const len = r(0.631, 1.149) * size;
    const fan = group(base, 0, 0, 0, i * 2.394 + r(-0.219, 0.236));
    fan.rotation.order = 'YXZ';
    fan.rotation.x = -r(0.116, 0.91);
    fan.scale.setScalar(len);
    part(fan, paint(r.pick(bracken), 41), fans[i % 2]);
    const pts = Array.from({ length: 9 }, (_, j) => {
      const t = j / 8;
      return [0, 0.244 * Math.sin(t * pi) + t * (0.61 - t * 0.362), t];
    });
    path(fan, leaf(0x7c9f47), pts, 0.01, 11, 4);
  }
}
function hump(x, t) {
  const side = smooth(-11.629, -10.804, x) * smooth(-6.871, -7.572, x);
  const height = 0.71 + 0.161 * Math.sin(x * 3.86) + 0.086 * Math.cos(7.448 * x + t);
  const lift = (0.68 + 0.32 * side) * height + 0.166 * Math.sin(2.834 * x + t * 4);
  return 0.117 + smooth(0.0, 1.217, t) * lift * side + 0.047 * t * Math.sin(t * 1.775 + x * 6.2);
}
function patchPoint(x, t, datum) {
  return [x, datum + hump(x, t), -1.982 - t * 1.457];
}
export function slope(p, datum, r) {
  // The back runs into the lower retaining wall. The apron on the front
  // meets the stone planter, with no voids behind the flowering shrubs.
  const patch = Array.from({ length: 19 }, (_, j) =>
    Array.from({ length: 47 }, (_, i) => patchPoint(-11.64 + i * 0.104, j / 18, datum))
  );
  skin(p, turf, patch);
  for (let edge of [patch[0], patch.map((row) => row[0]), patch.map((row) => row.at(-1))])
    skin(p, turf, [edge.map(([x, y, z]) => [x, datum - 0.01, z]), edge]);
  const seed = rng(2891);
  for (let i = 0; i < 62; i++) {
    const x = r(-11.593, -6.917),
      t = r(0.14, 0.99);
    const tone = r.pick([0x777a68, 0x999b81, 0x9da276]),
      size = r(0.082, 0.157),
      depth = r(0.074, 0.151);
    const point = patchPoint(x, t, datum);
    const [u, v, w] = point;
    if (i % 4 === 0 && x > -11.387 && x < -7.142) {
      const stone = box(p, rock(tone), u, v - 0.053, w, size * 2, size * 1.49, depth * 2, 0.046);
      stone.rotation.set(0.265, 0.61 * x, 0.146 * Math.sin(x * 34.7));
    } else if (i % 5 === 2) fern(p, seed, ...point, 0.243 + size);
    else tuft(p, ...point, size * 1.676, seed);
  }
  for (let i = 0; i < 88; i++) {
    const x = seed(-11.566, -7.047),
      t = seed(0.045, 0.985);
    const point = patchPoint(x, t, datum);
    if (i % 8) tuft(p, ...point, seed(0.077, 0.214), seed);
    else seasideDaisy(p, ...point, 0.056, i % 3 ? 0xfffbe0 : 0xf9d260, x * 4.61);
  }
  for (let [x, t, k] of [
    [-11.467, 0.83, 0.36],
    [-11.314, 0.687, 0.26],
    [-10.53, 0.807, 0.41],
    [-9.815, 0.85, 0.434],
    [-8.819, 0.415, 0.352],
    [-8.369, 0.635, 0.393],
    [-7.457, 0.813, 0.416],
    [-7.068, 0.786, 0.277],
  ])
    fern(p, seed, ...patchPoint(x, t, datum), k);
}

export function margins(root, east) {
  const r = rng(11881);
  const segments = [
    [-11.848, -11.774, -5.133, -11.774, 4.036, 83],
    [-11.788, -11.641, -11.788, -8.956, 4.036, 35],
    [-5.204, -11.641, -5.204, -8.749, 4.036, 32],
    [-8.466, -11.67, -8.528, -8.61, 4.036, 18],
    [-11.751, -7.024, -11.755, -4.516, 2.739, 28],
    [-7.235, -6.979, -7.246, -5.497, 2.739, 21],
    [-11.532, -7.032, -10.757, -7.028, 2.739, 14],
  ];
  for (let i = 0; i < 97; i++) {
    const x = r(7.739, 11.377),
      z = r(-11.51, -8.953);
    if ((x - 10.517) ** 2 + (z + 10.36) ** 2 < 0.107 || (x - 8.599) ** 2 + (z + 10.582) ** 2 < 0.104)
      continue;
    if (i % 9 === 0) fern(east, r, x, 1.421, z, r(0.206, 0.366));
    else tuft(east, x, 1.421, z, r(0.087, 0.224), r);
  }
  for (const [x0, z0, x1, z1, y, n] of segments) {
    for (let j = 0; j < n; j++) {
      const t = (j + r(0.023, 0.966)) / n;
      const x = x0 + (x1 - x0) * t + r(-0.064, 0.065),
        z = z0 + (z1 - z0) * t + r(-0.063, 0.06);
      if (j % 23 === 8) fern(root, r, x, y, z, 0.194);
      else if (j % 11 === 0) seasideDaisy(root, x, y, z, 0.042, r.pick([0xfdfff3, 0xf2c458]), r(0.0, 6.28));
      else tuft(root, x, y, z, r(0.048, 0.167), r);
      if (j % 4 === 3) {
        const stone = box(
          root,
          rock(r.pick([0x939079, 0xb0ad90, 0xc0b59c])),
          x,
          y + 0.005,
          z,
          0.076,
          0.036,
          0.111,
          0.017
        );
        stone.rotation.y = r(0.0, 6.28);
      }
    }
  }
}
