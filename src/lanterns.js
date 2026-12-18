// Cast gooseneck lamps and the three overhead lines crossing the basin.
import {
  group,
  pi,
  tau,
  rod,
  path,
  box,
  sag,
  ring,
  cyl,
  ball,
  metal,
  glow,
  rust,
  cement,
  revolve,
  iron,
  brass,
  rng,
  label,
  waterdrop,
  sides,
} from './model.js';
import { H } from './quay.js';

const dark = 0x263a43,
  jade = metal(0x1d6967),
  lip = metal(0x1e4a51);
const clamp = rust(0x4c6262),
  steel = metal(0x94a9a4);

function shade(k, number, drips) {
  // Porcelain lining, clips on the circular tube, and a guard over the globe.
  const lamp = glow(0xffefbd);
  cyl(k, iron, 0, 0.063, 0, 0.102, 0.177, 0.081, 20);
  for (let y of [0.071, 0.126]) ring(k, lip, 0, y, 0, y > 0.11 ? 0.084 : 0.096, 0.009, pi / 2, 0, 22, 6);
  revolve(
    k,
    jade,
    0,
    0,
    0,
    [
      [0.026, 0.057],
      [0.153, 0.039],
      [0.31, -0.029],
      [0.425, -0.079],
      [0.47, -0.142],
      [0.47, -0.18],
      [0.433, -0.196],
      [0.282, -0.144],
      [0.045, -0.109],
    ],
    44
  );
  ring(k, lip, 0, -0.178, 0, 0.459, 0.026, pi / 2, 0, 48);
  ring(k, lip, 0, 0.023, 0, 0.185, 0.006, pi / 2, 0, 32, 5);
  revolve(
    k,
    metal(0xd1ccac),
    0,
    0,
    0,
    [
      [0.45, -0.185],
      [0.43, -0.202],
      [0.283, -0.152],
      [0.162, -0.127],
      [0.058, -0.117],
    ],
    44
  );
  ring(k, lamp, 0, -0.198, 0, 0.343, 0.024, pi / 2, 0, 48);
  ball(k, glow(0xffefcb), 0, -0.159, 0, 0.138, 0.154, 0.138, 24);
  ring(k, clamp, 0, -0.17, 0, 0.146, 0.013, pi / 2, 0, 28);
  ring(k, steel, 0, -0.289, 0, 0.097, 0.006, pi / 2, 0, 24, 5);
  for (let j = 0; j < 8; j++) {
    const q = group(k, 0, 0, 0, (tau * j) / 8);
    if (!(j % 2)) {
      ring(q, steel, 0, -0.198, 0.343, 0.027, 0.005, 0, pi / 2, 16, 5);
      rod(q, iron, [0, -0.172, 0.341], [0, -0.151, 0.341], 0.007);
      path(
        q,
        lip,
        [
          [0, -0.162, 0.153],
          [0, -0.233, 0.136],
          [0, -0.297, 0.093],
          [0, -0.326, 0.041],
          [0, -0.33, 0],
        ],
        0.0054,
        12,
        6
      );
    }
    ball(q, brass, 0, 0.082, 0.095, 0.012, 0.012, 0.006, 8);
    ball(q, steel, 0, -0.157, 0.471, 0.013, 0.013, 0.006, 8);
  }
  const r = rng(6634 + number);
  for (let j = 0; j < 27; j++) {
    const a = r(0, tau),
      rad = r(0.005, 0.014),
      ledge = j % 3 ? 0.477 : 0.451;
    ball(k, waterdrop, Math.sin(a) * ledge, r(-0.192, -0.187), Math.cos(a) * ledge, rad, rad * 1.26, rad, 7);
  }
  const y = -0.201;
  // At post 09 the lip reaches over the quay. One bead falls to the sea.
  drips.push({ owner: k, pts: [[0, y, 0.459]], bottom: number === 9 ? 0 : H });
  drips.push({
    owner: k,
    pts: [
      [0.32, y, -0.321],
      [-0.46, y, 0],
    ],
    bottom: H,
  });
}

function lamppost(root, x, z, ry, high, number, drips) {
  const a = group(root, x, H, z, ry);
  cyl(a, dark, 0, 0.042, 0, 0.236, 0.081, 0.224, 20);
  revolve(
    a,
    jade,
    0,
    0,
    0,
    [
      [0.177, 0.082],
      [0.167, 0.155],
      [0.128, 0.215],
      [0.103, 0.562],
      [0.112, 0.636],
      [0.075, 0.673],
    ],
    20
  );
  for (let y of [0.146, 0.189, 0.269])
    ring(a, lip, 0, y, 0, y < 0.16 ? 0.166 : y < 0.2 ? 0.149 : 0.126, 0.008, pi / 2, 0, 20, 5);
  for (let j = 0; j < 6; j++) {
    const b = group(a, 0, 0, 0, (tau * j) / 6);
    cyl(b, clamp, 0, 0.092, 0.193, 0.018, 0.027, 0.018, 6);
  }
  cyl(a, dark, 0, high * 0.5, 0, 0.073, high, 0.052, 16);
  for (let h of [0.632, 0.737, high - 0.16, high + 0.082]) {
    cyl(a, clamp, 0, h, 0, h > 1 ? 0.076 : 0.096, 0.056);
    for (let s of sides) ball(a, brass, 0, h, s * (h > 1 ? 0.075 : 0.095), 0.013, 0.013, 0.007, 8);
  }
  path(
    a,
    dark,
    [
      [0, high - 0.09, 0],
      [0, high + 0.189, 0],
      [0.204, high + 0.442, 0],
      [0.538, high + 0.475, 0],
      [0.809, high + 0.309, 0],
      [0.813, high + 0.127, 0],
    ],
    0.043,
    28,
    12
  );
  for (let y of [0.999, 1.373]) cyl(a, clamp, 0, y, 0, 0.081, 0.039, 0.081, 16);
  const hatch = group(a, 0, 1.176, 0.061);
  box(hatch, lip, 0, 0, 0, 0.222, 0.389, 0.119, 0.018);
  box(hatch, dark, 0, 0, 0.063, 0.207, 0.374, 0.018, 0.01);
  box(hatch, jade, 0, 0, 0.079, 0.198, 0.352, 0.031, 0.011);
  box(hatch, iron, 0, 0.066, 0.094, 0.166, 0.128, 0.013);
  label(hatch, String(number).padStart(2, '0'), '#f1e8bc', '#264248', 0, 0.066, 0.102, 0.152, 0.11);
  for (let d of sides) {
    for (let s of sides) ball(hatch, steel, 0.073 * d, 0.148 * s, 0.095, 0.009, 0.009, 0.004, 8);
    cyl(hatch, clamp, -0.104, d * 0.091, 0.051, 0.014, 0.064, 0.014, 10);
  }
  for (let j = 0; j < 3; j++) {
    box(hatch, dark, 0, -0.052 - j * 0.027, 0.094, 0.113, 0.013, 0.006);
    box(hatch, lip, 0, -0.046 - j * 0.027, 0.101, 0.122, 0.008, 0.016).rotation.x = 0.43;
  }
  shade(group(a, 0.817, high + 0.056, 0), number, drips);
}

// The crossarms, insulators and the line run use the same reference frame.
const posts = [
  [-11.509, -1.764, 4.095, 1.37],
  [-7.047, -2.835, 4.725, -0.18],
  [6.963, -6.537, 4.196, 0.067],
];
function pole(root, [x, z, h, ry]) {
  const a = group(root, x, H, z, ry);
  const ceramic = metal(0xb2c7c0),
    rubber = 0x2f4142;
  cyl(a, metal(0x526562), 0, h * 0.5, 0, 0.081, h, 0.057, 16);
  cyl(a, lip, 0, h, 0, 0.066, 0.074, 0.06);
  cyl(a, cement(0x99a39a), 0, 0.327, 0, 0.133, 0.654, 0.121, 12);
  for (let j = 0; j < 4; j++)
    cyl(a, j % 2 ? 0xf5b828 : 0x323d3d, 0, 0.717 + j * 0.132, 0, 0.088, 0.133, 0.088, 14);
  for (let y of [h - 0.383, h - 0.827]) {
    box(a, iron, 0, y, 0, 0.175, 0.061, 1.041, 0.005);
    cyl(a, clamp, 0, y, 0, 0.078, 0.143, 0.076, 16);
    for (let s of sides) {
      box(a, steel, 0.089 * s, y, 0, 0.011, 0.096, 0.15, 0.003);
      ball(a, iron, 0.101 * s, y, 0, 0.015, 0.024, 0.024, 7);
      rod(a, clamp, [0, y - 0.222, 0], [0, y - 0.019, s * 0.336], 0.012);
      const ceramicPost = group(a, 0, y, s * 0.399);
      cyl(ceramicPost, steel, 0, -0.041, 0, 0.027, 0.041, 0.027, 6);
      cyl(ceramicPost, steel, 0, 0.038, 0, 0.047, 0.016, 0.048, 9);
      cyl(ceramicPost, 0x758d8d, 0, 0.121, 0, 0.038, 0.192, 0.036);
      for (let i = 0; i < 3; i++) {
        cyl(ceramicPost, ceramic, 0, 0.069 + i * 0.041, 0, 0.067, 0.026, 0.045, 14);
        ring(ceramicPost, ceramic, 0, 0.057 + i * 0.041, 0, 0.062, 0.005, pi / 2, 0, 16, 5);
      }
      cyl(ceramicPost, ceramic, 0, 0.218, 0, 0.046, 0.019, 0.041, 14);
      ring(ceramicPost, rubber, 0, 0.19, 0, 0.037, 0.009, pi / 2, 0, 14, 5);
    }
  }
  const boxAt = group(a, 0.174, h - 1.337, 0, pi / 2);
  box(boxAt, metal(0x667572), 0, 0, 0, 0.265, 0.463, 0.246, 0.028);
  box(boxAt, clamp, 0, 0.217, 0, 0.287, 0.032, 0.279, 0.012);
  box(boxAt, rubber, 0, -0.01, 0.121, 0.223, 0.368, 0.027, 0.009);
  box(boxAt, metal(0x75857f), 0, -0.01, 0.137, 0.214, 0.352, 0.012, 0.007);
  for (let j = 0; j < 5; j++) box(boxAt, iron, 0, -0.072 - j * 0.018, 0.148, 0.141, 0.009, 0.016);
  for (let s of sides) {
    cyl(a, iron, 0, h - 1.347 + 0.161 * s, 0, 0.083, 0.03, 0.08, 12);
    cyl(boxAt, rubber, 0.063 * s, -0.236, 0, 0.023, 0.061, 0.023);
    path(
      boxAt,
      rubber,
      [
        [0.063 * s, -0.25, 0],
        [0.063 * s, -0.313, 0],
        [0.045 * s, -0.402, -0.143],
        [0, -0.453, -0.212],
      ],
      0.011,
      12,
      5
    );
    path(
      a,
      rubber,
      [
        [0.134, h - 1.106, 0.057 * s],
        [0.152, h - 0.972, 0.186 * s],
        [0.139, h - 0.824, 0.303 * s],
        [0.086, h - 0.68, 0.396 * s],
        [0, h - 0.638, 0.399 * s],
      ],
      0.01,
      16,
      5
    );
  }
  cyl(a, clamp, 0, h - 1.781, 0, 0.077, 0.055);
  box(boxAt, 0xe7b94a, 0, 0.067, 0.147, 0.081, 0.088, 0.008);
  label(boxAt, '⚡', null, '#3f3c38', 0, 0.067, 0.152, 0.074, 0.085);
}
function insulator([x, z, h, ry], i) {
  const d = i === 0 || i === 3 ? 0.399 : -0.399;
  return [x + Math.sin(ry) * d, H + h - (i < 2 ? 0.194 : 0.638), z + Math.cos(ry) * d];
}
export function lighting(root, drips) {
  lamppost(root, -7.383, 4.616, 0.348, 3.695, 7, drips);
  lamppost(root, 5.883, -6.966, pi - 0.149, 3.687, 8, drips);
  lamppost(root, -4.837, -6.151, -0.149, 3.567, 9, drips);
  for (const post of posts) pole(root, post);
  for (let j = 1; j < 3; j++)
    for (let i = 0; i < 3; i++) {
      const u = insulator(posts[j - 1], i),
        v = insulator(posts[j], i);
      sag(root, 0x344a4e, u, v, (j === 1 ? 0.417 : 0.932) + i * 0.054, 0.012, 26);
    }
  sag(root, 0x415b5c, insulator(posts[1], 3), [-7.383, H + 3.541, 4.616], 0.88, 0.013, 20);
}
