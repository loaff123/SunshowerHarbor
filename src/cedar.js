// Lapstrake cedar dinghy, hull up on a pair of timber trestles.
import {
  T,
  V,
  pi,
  group,
  box,
  rod,
  ball,
  beam,
  ring,
  skin,
  path,
  metal,
  wood,
  paint,
  rust,
  waterdrop,
  label,
  iron,
  brass,
  sides,
  rng,
} from './model.js';
import { H } from './quay.js';

export const slipY = (x) => H - 0.012 - ((x + 11.94) * 1.29) / 6.82;
const cradleHeight = 0.582;
const oak = wood(0x855539),
  copper = metal(0xc3854d),
  turquoise = metal(0x246d72);
const stations = [
  [-2.543, 0.494, 0.188],
  [-2.294, 0.636, 0.122],
  [-1.913, 0.749, 0.071],
  [-1.359, 0.829, 0.025],
  [-0.75, 0.877, 0],
  [0.028, 0.88, 0],
  [0.754, 0.825, 0.018],
  [1.31, 0.722, 0.079],
  [1.718, 0.604, 0.143],
  [2.059, 0.424, 0.19],
  [2.384, 0.197, 0.23],
  [2.565, 0.01, 0.29],
];
const curve = new T.CatmullRomCurve3(
  stations.map((v) => V(...v)),
  false,
  'centripetal'
);
const offsets = curve.getPoints(44);
const planks = [0xbc5a2d, 0xca7436, 0xb95c2d, 0xbf6735, 0xd47e41, 0xb95626, 0xc57335];

function point({ x, y: w, z: h }, j, sign, offset = 0) {
  const a = (j * pi) / 14;
  const z = Math.max(0.003, w + offset) * Math.pow(Math.max(0, Math.cos(a)), 1.32);
  return [x, h + (0.486 - h * 0.452 + offset) * Math.sin(a), sign * z];
}
const row = (j, sign, offset) => offsets.map((o) => point(o, j, sign, offset));
function atX(x) {
  let i = 1;
  while (i < offsets.length - 1 && offsets[i].x < x) i++;
  const a = offsets[i - 1],
    b = offsets[i];
  return a.clone().lerp(b, (x - a.x) / (b.x - a.x));
}

function strakes(p, s) {
  const r = rng(127 + s);
  for (let j = 0; j < 7; j++) {
    // Exposed plank lip, caulking, and the darker inner face that the cat sees.
    const c = paint(planks[j], 45);
    const outer = [row(j, s, 0.006), row(j + 0.312, s, 0.004), row(j + 0.693, s, 0.002), row(j + 1, s, 0)];
    const inner = [row(j, s, -0.026), row(j + 0.5, s, -0.026), row(j + 1, s, -0.026)];
    skin(p, c, outer);
    skin(p, wood(j % 2 ? 0xa86539 : 0xb77744), inner);
    if (j > 0) {
      skin(p, wood(0x844128), [row(j, s), row(j, s, 0.007)]);
      path(p, wood(0x854022), row(j, s, 0.007), 0.0046, 55, 5);
    } else skin(p, oak, [outer[0], inner[0]]);
    for (let idx of [2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 43]) {
      if (idx >= 40 && j > 4) continue;
      const centre = point(offsets[idx], j + 0.148, s, 0.0059);
      const pin = ball(p, idx % 12 === 4 ? brass : copper, ...centre, 0.0105, 0.0105, 0.0055, 7);
      pin.rotation.x = (-s * (j + 0.148) * pi) / 14;
    }
    for (let k = 0; k < 5; k++) {
      const q = point(offsets[Math.floor(r(2, 42))], j + r(0.22, 0.86), s, 0.006);
      const w = r(0.002, 0.0076);
      ball(p, waterdrop, ...q, w, 0.92 * w, w, 7);
    }
  }
  path(p, turquoise, row(0, s), 0.046, 58, 10);
  path(p, metal(0xfff0c9), row(0.414, s), 0.031, 58, 9);
  for (let j = 4; j <= 36; j += 4) {
    const rib = Array.from({ length: 17 }, (_, k) => point(offsets[j], (7 * k) / 16, s, -0.057));
    path(p, oak, rib, 0.034, 19, 8);
    if (j % 8 === 4) ball(p, brass, ...point(offsets[j], 0.89, s, 0.004), 0.015);
    const cleat = point(offsets[j], 0, s, 0.042);
    ball(p, copper, ...cleat, 0.013, 0.012, 0.008, 8);
  }
}

function theEnds(p) {
  const stern = offsets[0],
    bow = offsets.at(-1);
  // Four solid arcs at the transom. Their outer edges are sampled from
  // the planks themselves, including the narrow closing strake at the keel.
  const a = group(p, stern.x, 0, 0);
  const face = (sign) => Array.from({ length: 22 }, (_, j) => point(stern, j / 3, sign, 0.002));
  const aft = [face(1), face(-1)];
  for (let s of [-0.016, 0.031]) {
    const rows = aft.map((list) => list.map(([, y, z]) => [s, y, z]));
    skin(a, wood(s < 0 ? 0x9f4825 : 0x985132), rows);
  }
  for (let list of aft) {
    skin(
      a,
      oak,
      [-0.016, 0.031].map((x) => list.map(([, y, z]) => [x, y, z]))
    );
    path(
      a,
      wood(0x75391d),
      list.map(([, y, z]) => [-0.015, y, z]),
      0.013,
      28,
      6
    );
  }
  box(a, turquoise, 0.002, stern.z, 0, 0.067, 0.074, 1.034, 0.012);
  box(a, metal(0xfff1c7), -0.017, stern.z + 0.045, 0, 0.059, 0.022, 0.996, 0.006);
  for (let d of sides) {
    box(a, rust(0x705441), -0.028, 0.329, d * 0.328, 0.026, 0.135, 0.064, 0.008);
    for (let y of [0.282, 0.379]) ball(a, brass, -0.044, y, d * 0.328, 0.008, 0.011, 0.011, 8);
    ring(a, iron, -0.066, 0.325, d * 0.328, 0.037, 0.01, 0, pi / 2, 15, 5);
  }
  const plate = group(a, -0.023, 0.381, 0, -pi / 2);
  plate.rotation.order = 'YXZ';
  plate.rotation.z = pi;
  box(plate, metal(0xb99352), 0, 0, 0, 0.447, 0.122, 0.016, 0.009);
  label(plate, 'し ず く', '#234c52', '#ffe7ac', 0, 0.001, 0.009, 0.41, 0.099);
  for (let s of sides) ball(plate, iron, s * 0.192, 0, 0.011, 0.009, 0.009, 0.004, 8);
  const keel = offsets.map((o) => [o.x, point(o, 7, 1)[1] + 0.011, 0]);
  keel.push(
    [bow.x + 0.027, 0.598, 0],
    [bow.x + 0.036, 0.483, 0],
    [bow.x + 0.022, 0.349, 0],
    [bow.x, 0.29, 0]
  );
  path(p, wood(0xa86236), keel, 0.045, 77, 10);
  const fillet = keel.slice(0, -4).map(([x, y, z]) => [x, y + 0.043, z]);
  path(p, copper, fillet, 0.008, 61, 6);
  for (let j = 1; j < fillet.length; j += 3) ball(p, brass, ...fillet[j], 0.012, 0.007, 0.012, 8);
  const stem = group(p, bow.x + 0.079, 0.438, 0);
  box(stem, iron, 0, 0, 0, 0.023, 0.132, 0.053, 0.011);
  ring(stem, copper, 0.034, 0, 0, 0.043, 0.011, 0, 0, 18, 6);
  for (let s of sides) ball(stem, brass, 0.014, s * 0.047, 0, 0.007, 0.009, 0.009, 8);
  for (let s of sides) {
    const f = group(p, bow.x - 0.058, 0.381, 0.069 * s);
    rod(f, brass, [-0.026, 0.011, -s * 0.035], [0, 0.011, s * 0.003], 0.018, 0.014, 8);
  }
}

function cradle(g, x) {
  const { y: breadth, z: sheer } = atX(x);
  const top = cradleHeight + sheer - 0.074;
  const foot = rust(0x60665e);
  box(g, oak, x, top - 0.067, 0, 0.167, 0.134, 2.053, 0.012);
  for (let s of sides) {
    const z = s * 0.83;
    box(g, iron, x, top + 0.014, breadth * s, 0.154, 0.036, 0.209, 0.017);
    beam(g, oak, [x, 0.106, z], [x, top - 0.086, s * 0.578], 0.125, 0.129, 0.009);
    box(g, foot, x, 0.105, z, 0.207, 0.065, 0.18, 0.007);
    for (let u of sides) {
      box(g, foot, x + 0.089 * u, 0.133, z, 0.015, 0.113, 0.167, 0.006);
      ball(g, iron, x + 0.103 * u, 0.157, z, 0.011, 0.018, 0.018, 7);
      ball(g, iron, x + 0.088 * u, top - 0.065, 0.58 * s, 0.016, 0.026, 0.026, 8);
    }
    box(g, foot, x, top - 0.065, 1.026 * s, 0.15, 0.119, 0.013, 0.006);
    ball(g, brass, x, top - 0.067, 1.038 * s, 0.024, 0.024, 0.012, 8);
  }
}

export function cedarSkiff(root) {
  const a = group(root, -8.48, slipY(-8.48), 10.249);
  a.rotation.z = -Math.atan(1.29 / 6.82);
  const p = group(a, 0, cradleHeight, 0);
  strakes(p, -1);
  strakes(p, 1);
  theEnds(p);
  for (let x of [-1.576, 1.414]) cradle(a, x);
}
