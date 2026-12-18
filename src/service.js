// Back lane, facing the landward cut. The service equipment projects less
// than the width of the concrete ledge and leaves the interior walls usable.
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
  metal,
  cement,
  wood,
  rust,
  art,
  text,
  label,
  brass,
  iron,
  sides,
  rng,
} from './model.js';
import { H } from './quay.js';
const enamel = metal(0xe2dfcc),
  zinc = metal(0xa2b2ac),
  jade = metal(0x3b706f),
  patina = rust(0x907665);
function condenser(p, x, y, k) {
  const a = group(p, x, y, 0.052);
  a.scale.setScalar(k);
  for (let s of sides) {
    box(a, iron, 0.339 * s, -0.249, 0.128, 0.066, 0.06, 0.387, 0.008);
    rod(a, iron, [0.339 * s, -0.49, -0.042], [0.339 * s, -0.261, 0.251], 0.023);
    box(a, iron, 0.339 * s, -0.391, -0.025, 0.07, 0.307, 0.048, 0.006);
    cyl(a, 0x50636b, 0.339 * s, -0.182, 0.143, 0.041, 0.072);
  }
  box(a, enamel, 0, 0.132, 0.136, 0.973, 0.579, 0.325, 0.025);
  box(a, zinc, 0, -0.142, 0.135, 0.967, 0.042, 0.331, 0.007);
  box(a, zinc, 0.203, 0.136, 0.3, 0.014, 0.559, 0.017);
  label(a, '凪  冷 熱', '#e6f0df', '#48778a', 0.34, 0.284, 0.305, 0.214, 0.062);
  for (let j = 0; j < 9; j++) box(a, 0x728a83, 0.35, -0.076 + j * 0.023, 0.302, 0.195, 0.012, 0.013);
  const f = group(a, -0.142, 0.138, 0.308);
  cyl(f, 0x2b4350, 0, 0, 0.008, 0.248, 0.026, 0.246, 44).rotation.x = pi / 2;
  for (let i = 0; i < 4; i++) {
    const g = group(f);
    g.rotation.z = (i * pi) / 2 + 0.103;
    ball(g, 0x5a747a, 0.093, 0.073, 0.026, 0.065, 0.129, 0.013, 12).rotation.z = -0.451;
  }
  ring(f, zinc, 0, 0, 0.042, 0.251, 0.016, 0, 0, 42);
  for (let i = 1; i <= 7; i++) ring(f, zinc, 0, 0, 0.046, i * 0.032, 0.004, 0, 0, 36, 4);
  cyl(f, metal(0x809692), 0, 0, 0.051, 0.044, 0.041, 0.051).rotation.x = pi / 2;
  for (let i = 0; i < 8; i++)
    rod(
      f,
      zinc,
      [0, 0, 0.054],
      [0.247 * Math.cos((i * pi) / 4), 0.247 * Math.sin((i * pi) / 4), 0.048],
      0.005
    );
  path(
    a,
    enamel,
    [
      [0.469, 0.179, 0.076],
      [0.571, 0.169, 0.075],
      [0.638, 0.244, 0.075],
      [0.635, 0.706, 0.076],
      [0.631, 0.808, -0.051],
    ],
    0.033,
    19
  );
  for (let i = 0; i < 4; i++) ring(a, zinc, 0.635, 0.286 + i * 0.116, 0.076, 0.032, 0.006, pi / 2);
}
function shutter(p, x, y, w, h, count) {
  const f = group(p, x, y, 0.063);
  box(f, jade, 0, 0, 0, w + 0.071, h + 0.074, 0.099, 0.012);
  box(f, 0x395763, 0, 0, 0.049, w, h, 0.037);
  for (let j = 0; j < count; j++) {
    box(
      f,
      metal(j % 2 ? 0x9bb0a7 : 0xaab7a8),
      0,
      ((j - (count - 1) * 0.5) * h) / count,
      0.073,
      w - 0.022,
      (0.65 * h) / count,
      0.037
    ).rotation.x = -0.46;
  }
  box(f, zinc, 0, -h * 0.5, 0.083, w + 0.125, 0.049, 0.123, 0.007);
  for (let s of sides) box(f, metal(0x6b877e), s * w * 0.5, 0, 0.09, 0.049, h + 0.071, 0.079, 0.006);
}
function pipes(a, x, y, z) {
  const u = group(a, x, 0, 0);
  path(
    u,
    zinc,
    [
      [0, 0.106, 0.312],
      [0, 0.187, 0.169],
      [0, 0.311, 0.153],
      [0, 1.672, 0.156],
      [0, y - 0.405, 0.156],
      [0, y - 0.312, z - 0.018],
      [0, y - 0.147, z],
    ],
    0.057,
    27,
    12
  );
  for (let h of [0.45, 1.32, y - 0.602]) {
    box(u, iron, 0, h, 0.071, 0.141, 0.062, 0.174);
    ring(u, patina, 0, h, 0.157, 0.063, 0.015, pi / 2);
    ball(u, brass, 0, h, 0.217, 0.014);
  }
  box(u, 0x4c6569, 0, 0.01, 0.276, 0.278, 0.021, 0.284, 0.011);
  for (let j = 0; j < 7; j++) box(u, zinc, (j - 3) * 0.037, 0.022, 0.271, 0.019, 0.017, 0.285);
}
function meter(p, x, y) {
  const f = group(p, x, y, 0.076);
  box(f, iron, 0, 0, 0, 0.519, 0.763, 0.152, 0.018);
  box(f, metal(0x859698), 0, 0, 0.089, 0.471, 0.727, 0.072, 0.011);
  box(f, 0x273f4c, 0, 0.161, 0.124, 0.239, 0.147, 0.032, 0.006);
  label(f, '2 6 8 3 7', '#dce2cf', '#354b50', 0, 0.162, 0.143, 0.184, 0.083);
  for (let j = 0; j < 4; j++) box(f, 0x435f60, 0, -0.214 + 0.041 * j, 0.126, 0.36, 0.023, 0.028, 0.007);
  ball(f, brass, 0.14, -0.003, 0.147, 0.024);
  for (let s of sides) {
    path(
      f,
      jade,
      [
        [s * 0.14, -0.338, 0.062],
        [s * 0.151, -0.441, 0.068],
        [s * 0.107, -0.53, 0.052],
        [s * 0.129, -y, 0.047],
      ],
      0.027
    );
  }
}
function emblem() {
  return art('fisheries-tile', 640, 424, (g, w, h) => {
    const r = rng(75);
    g.fillStyle = '#fcf3d6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#458184';
    g.lineWidth = 9;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#cb6644';
    g.beginPath();
    g.arc(311, 152, 86, 0, tau);
    g.fill();
    for (let y of [154, 182, 213]) {
      g.fillStyle = y === 154 ? '#367784' : y === 182 ? '#4b979f' : '#2e7182';
      g.beginPath();
      g.moveTo(47, 259);
      for (let x = 47; x <= 593; x += 2) g.lineTo(x, y + 16 * Math.sin(x * 0.031 + y * 0.041));
      g.lineTo(593, 259);
      g.fill();
      g.strokeStyle = '#fff7d9';
      g.lineWidth = 7;
      g.stroke();
    }
    text(g, '凪 浦 漁 協', 320, 332, 86, '#2b5b5e');
    g.fillStyle = '#845c3730';
    for (let i = 0; i < 490; i++) g.fillRect(r(0, w), r(0, h), r(1, 11), r(0.5, 4));
  });
}

export function serviceLane(root) {
  const a = group(root, -1.395, H, -11.55, pi);
  for (let s of sides) pipes(a, 2.645 * s, 3.61, 0.318);
  box(a, cement(0xa0a9a2), 0, 0.154, 0.045, 5.82, 0.308, 0.09, 0.012);
  box(a, zinc, 0, 3.379, 0.042, 5.782, 0.141, 0.1, 0.008);
  for (let x of [-1.626, 1.646]) shutter(a, x, 2.666, 1.217, 0.569, 7);
  box(a, jade, 0, 1.926, 0.091, 1.689, 1.129, 0.074, 0.017);
  sheet(a, emblem(), 0, 1.926, 0.13, 1.663, 1.103);
  for (let s of sides)
    for (let u of sides) ball(a, patina, s * 0.8, 1.926 + u * 0.519, 0.135, 0.019, 0.019, 0.01);
  condenser(a, -1.916, 0.945, 0.909);
  meter(a, 1.699, 1.258);
  path(
    a,
    zinc,
    [
      [1.754, 1.549, 0.117],
      [1.749, 1.79, 0.117],
      [1.624, 1.971, 0.105],
      [1.211, 2.104, 0.096],
      [1.169, 2.194, -0.04],
    ],
    0.028,
    13
  );

  const f = group(root, 4.285, H, -11.538, pi);
  for (const s of sides) {
    pipes(f, 2.079 * s, 2.91, 0.3645);
    box(f, jade, s * 2.247, 1.372, 0, 0.132, 2.742, 0.103, 0.011);
  }
  for (let i = 0; i < 13; i++)
    box(f, wood(i % 3 ? 0xab7855 : 0xa7734f), (i - 6) * 0.348, 0.381, 0.019, 0.339, 0.527, 0.039, 0.004);
  for (let h of [0.134, 0.657, 2.587]) box(f, jade, 0, h, 0.026, 4.578, 0.072, 0.071, 0.006);
  for (let x of [-1.151, 0.163]) shutter(f, x, 2.038, 1.021, 0.511, 6);
  meter(f, 1.454, 1.4);
  path(
    f,
    zinc,
    [
      [1.49, 1.671, 0.117],
      [1.493, 2.322, 0.107],
      [1.39, 2.469, 0.081],
      [1.029, 2.477, 0.076],
      [0.945, 2.48, -0.01],
    ],
    0.031,
    23
  );
  condenser(f, -1.129, 0.695, 0.785);
  box(f, zinc, 0.311, 0.923, 0.092, 0.609, 0.419, 0.17, 0.014);
  label(f, 'バ ス 連 絡', '#a75136', '#fff7d5', 0.311, 0.97, 0.179, 0.524, 0.143);
  box(f, iron, 0.311, 0.855, 0.177, 0.479, 0.029, 0.024, 0.003);
  box(f, jade, 0.311, 0.887, 0.196, 0.497, 0.018, 0.064, 0.004).rotation.x = 0.31;
}
