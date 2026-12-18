import {
  pi,
  tau,
  group,
  box,
  ball,
  cyl,
  rod,
  ring,
  path,
  sheet,
  skin,
  metal,
  paint,
  glow,
  art,
  label,
  text,
  brass,
  iron,
  sides,
  rng,
  waterdrop,
} from './model.js';
import { cedarSkiff } from './cedar.js';
import { H } from './quay.js';

// Hinges, butterfly draw latches, recessed side handles and a little
// brass quaver. The beige name plate belongs to the band at the hill school.
function fittings(p, w, d, i) {
  const chrome = metal(0xd6ddda),
    dark = metal(0x42596a),
    alloy = metal(0x8b9da3);
  for (let s of sides) {
    const front = group(p, w * 0.5 + 0.028, 0.207, s * d * 0.306, pi / 2);
    box(front, dark, 0, -0.003, 0.008, 0.062, 0.076, 0.013, 0.006);
    for (let u of sides) {
      box(front, chrome, 0.026 * u, 0.029, 0.022, 0.007, 0.064, 0.022, 0.003);
      for (let v of sides) ball(front, chrome, u * 0.041, 0.044 * v, -0.016, 0.006, 0.006, 0.004, 8);
    }
    rod(front, brass, [-0.028, 0.035, 0.025], [0.028, 0.035, 0.025], 0.005);
    rod(front, chrome, [-0.031, -0.006, 0.027], [0.031, -0.006, 0.027], 0.005);
    box(front, metal(0xe6b65e), 0, -0.014, 0.027, 0.039, 0.055, 0.014, 0.004);
    cyl(front, iron, 0, -0.026, 0.035, 0.006, 0.005, 0.006, 8).rotation.x = pi / 2;
    box(front, iron, 0, -0.032, 0.035, 0.003, 0.011, 0.005);
    const rear = group(p, -w * 0.5 - 0.013, 0.206, s * d * 0.239, -pi / 2);
    for (let j = -1; j < 2; j++)
      rod(rear, j ? chrome : alloy, [j * 0.043 - 0.02, 0, 0.007], [j * 0.043 + 0.02, 0, 0.007], 0.012);
    for (let x of sides)
      for (let y of sides) {
        ball(rear, dark, 0.047 * x, 0.031 * y, 0.002, 0.007, 0.007, 0.004, 8);
        ball(rear, chrome, 0.047 * x, 0.031 * y, 0.004, 0.004, 0.004, 0.004, 8);
      }
    const end = group(p, 0, 0.18, s * (d * 0.5 + 0.022), s === 1 ? 0 : pi);
    box(end, alloy, 0, 0.049, 0.005, w * 0.327, 0.016, 0.016, 0.004);
    box(end, iron, 0, 0.013, 0.006, w * 0.349, 0.049, 0.014, 0.004);
    path(
      end,
      chrome,
      [
        [-0.058, 0.014, 0.007],
        [-0.049, -0.011, 0.031],
        [0.05, -0.011, 0.031],
        [0.058, 0.014, 0.007],
      ],
      0.009,
      11
    );
    for (let j of sides) {
      cyl(end, dark, 0.043 * j, 0.047, 0.016, 0.004, 0.006, 0.004, 6).rotation.x = pi / 2;
      ball(end, alloy, 0.406 * w * j, -0.073, -0.009, 0.012, 0.012, 0.004);
      ball(end, chrome, 0.406 * w * j, 0.092, -0.011, 0.012, 0.012, 0.004);
      ball(p, chrome, j * (w * 0.5 + 0.01), 0.275, s * (d * 0.5 - 0.043), 0.004, 0.012, 0.012);
      ball(p, alloy, j * (w * 0.5 + 0.012), 0.096, s * (d * 0.5 - 0.043), 0.004, 0.013, 0.013);
      for (let u of [-0.261, 0, 0.261]) ball(p, alloy, 0.343 * w * j, 0.344, d * u, 0.008, 0.004, 0.008, 6);
    }
    box(p, metal(0xb5bdba), s * (w * 0.5 + 0.001), 0.073, 0, 0.003, 0.006, d * 0.841);
  }
  const h = group(p, w * 0.5 + 0.021, 0.184, 0, pi / 2);
  for (let s of sides) {
    box(h, alloy, 0.153 * s, 0.002, 0.005, 0.065, 0.069, 0.027, 0.011);
    cyl(h, brass, 0.147 * s, 0.001, 0.021, 0.019, 0.006, 0.019, 12).rotation.x = pi / 2;
    cyl(h, dark, 0.147 * s, 0.001, 0.026, 0.011, 0.008, 0.01, 8).rotation.x = pi / 2;
    rod(h, chrome, [0.148 * s, 0, 0.024], [0.084 * s, -0.009, 0.053], 0.012);
    box(h, dark, 0.104 * s, -0.009, 0.048, 0.026, 0.045, 0.031, 0.008);
  }
  box(h, 0x253849, 0, -0.009, 0.053, 0.203, 0.047, 0.042, 0.014);
  for (let j = -6; j <= 6; j++) box(h, 0x445765, j * 0.0138, -0.009, 0.074, 0.006, 0.032, 0.002);
  if (i) {
    path(
      h,
      0xbe4c3a,
      [
        [-0.139, 0.002, 0.032],
        [-0.162, -0.031, 0.056],
        [-0.184, -0.074, 0.048],
        [-0.15, -0.044, 0.049],
        [-0.139, 0.002, 0.033],
      ],
      0.003,
      16
    );
    ring(h, brass, -0.184, -0.081, 0.048, 0.013, 0.003, 0, -0.11, 14, 5);
    const f = group(h, -0.189, -0.092, 0.051, 0.093);
    f.rotation.z = 0.167;
    ball(f, metal(0xd6943a), -0.02, -0.042, 0.003, 0.021, 0.014, 0.007).rotation.z = 0.412;
    box(f, brass, -0.005, -0.023, 0, 0.009, 0.058, 0.008, 0.003);
    path(
      f,
      brass,
      [
        [-0.005, 0.001, 0],
        [0.008, -0.009, 0],
        [0.016, -0.023, 0],
        [0.014, -0.034, 0],
      ],
      0.005,
      8
    );
  }
  const id = art('brass-tag' + i, 384, 112, (g, w, h) => {
    g.fillStyle = i ? '#235668' : '#3b5165';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2cb63';
    g.fillRect(0, 0, 24, h);
    text(g, i ? 'T b .   0 7' : 'T b .   0 2', 204, 54, 73, '#fff4ce', 325);
  });
  sheet(p, id, w * 0.5 + 0.003, 0.108, 0.273, 0.129, 0.039, pi / 2);
  const r = rng(604 + i);
  for (let j = 0; j < 48; j++) {
    const x = r(-0.155, 0.155),
      z = r(-0.588, 0.553),
      sz = r(0.0029, 0.009);
    if (Math.abs(z - 0.238) < 0.118 && Math.abs(x) < 0.075) continue;
    if (Math.abs(Math.abs(x) - w * 0.341) < 0.018) continue;
    ball(p, waterdrop, x, 0.33, z, sz, sz * 0.626, sz * r(0.94, 1.36), 7);
  }
}
function hardCase(root, x, z, ry, length, i) {
  const g = group(root, x, H, z, i ? ry + pi : ry);
  const dark = 0x30434a,
    alloy = metal(0xc8d1d2),
    trim = metal(0x8c9fa3);
  let w = i === 0 ? 0.455 : 0.394,
    d = length;
  box(g, alloy, 0, 0.176, 0, w, 0.306, d, 0.052);
  box(g, trim, 0, 0.209, 0, w + 0.011, 0.044, d + 0.016, 0.011);
  box(g, dark, 0, 0.212, 0, w + 0.014, 0.014, d + 0.019, 0.005);
  for (let s of sides) {
    for (let r of sides) {
      box(g, dark, s * (w * 0.5 - 0.041), 0.103, r * (d * 0.5 - 0.042), 0.107, 0.17, 0.102, 0.024);
      box(
        g,
        metal(0x728087),
        s * (w * 0.5 - 0.041),
        0.275,
        r * (d * 0.5 - 0.042),
        0.101,
        0.115,
        0.102,
        0.024
      );
      cyl(g, 0x1d2731, s * (w * 0.5 - 0.085), 0.021, r * (d * 0.5 - 0.092), 0.038, 0.036);
      ball(g, brass, s * (w * 0.5 - 0.04), 0.332, r * (d * 0.5 - 0.038), 0.016, 0.008, 0.016);
    }
    box(g, metal(0x9caeb3), s * w * 0.341, 0.332, 0, 0.033, 0.022, d * 0.859, 0.01);
    box(g, metal(0xdce5e4), 0, 0.336, s * (d * 0.5 - 0.153), w * 0.863, 0.033, 0.051, 0.014);
    box(g, trim, 0, 0.168, s * d * 0.5, w * 0.484, 0.175, 0.016, 0.008);
    box(g, dark, 0, 0.174, s * (d * 0.5 + 0.013), w * 0.359, 0.145, 0.019, 0.007);
    box(g, dark, w * 0.5, 0.185, s * d * 0.306, 0.022, 0.122, 0.103, 0.006);
    box(g, metal(0xdfcc8d), w * 0.5 + 0.018, 0.207, s * d * 0.306, 0.028, 0.101, 0.072, 0.006);
    box(g, trim, -w * 0.5, 0.206, s * d * 0.239, 0.028, 0.094, 0.136, 0.008);
    box(g, dark, w * 0.5, 0.186, s * 0.151, 0.047, 0.072, 0.063, 0.008);
  }
  fittings(g, w, d, i);
  box(g, 0x475a62, 0, 0.337, 0.238, 0.137, 0.016, 0.232, 0.008);
  label(
    g,
    i ? '吹奏楽部' : '凪浦高校',
    '#f7efd6',
    '#2b4959',
    0,
    0.347,
    0.238,
    0.212,
    0.084,
    i ? pi / 2 : -pi / 2,
    -pi / 2
  );
  if (i)
    sheet(
      g,
      art('case-sticker', 96, 96, (g) => {
        g.fillStyle = '#166e84';
        g.beginPath();
        g.arc(48, 48, 46, 0, tau);
        g.fill();
        text(g, '♫', 47, 50, 68, '#fffada');
      }),
      0,
      0.342,
      -0.334,
      0.114,
      0.114,
      1.667,
      -pi / 2
    );
}
function umbrella(root, drips) {
  const a = group(root, -6.277, H + 0.579, 1.269, 0.239);
  a.rotation.order = 'YXZ';
  a.rotation.x = 0.78436;
  a.rotation.z = -0.42615; // Two rib tips and the crook rest on the pavement.
  const steel = metal(0x647a84),
    edge = metal(0xcadee2),
    fabric = paint(0xaeebed, 36, 0.207);
  const r = rng(301),
    count = 8,
    radius = 0.79;
  const point = (j, f, t) => {
    let angle = (tau * (j + f)) / count;
    let q = radius * t * (1 - 0.038 * Math.sin(pi * f) * t * t);
    return [
      q * Math.sin(angle),
      0.462 * (1 - 0.855 * t * t - 0.145 * Math.pow(t, 6)) + 0.046 * Math.sin(pi * f) * t,
      q * Math.cos(angle),
    ];
  };
  cyl(a, steel, 0, -0.091, 0, 0.012, 1.265);
  cyl(a, edge, 0, 0.521, 0, 0.029, 0.129, 0.013, 8);
  cyl(a, 0xe9ede3, 0, -0.658, 0, 0.026, 0.223, 0.03, 12);
  path(
    a,
    0xe5eddf,
    [
      [0, -0.748, 0],
      [0, -0.828, 0],
      [-0.056, -0.882, 0],
      [-0.124, -0.855, 0],
      [-0.143, -0.773, 0],
    ],
    0.027,
    16,
    9
  );
  ball(a, 0x79979d, -0.143, -0.773, 0, 0.029);
  cyl(a, edge, 0, -0.132, 0, 0.038, 0.134, 0.03);
  cyl(a, steel, 0, -0.088, 0, 0.042, 0.026, 0.04);
  cyl(a, brass, 0, -0.555, 0, 0.031, 0.042, 0.032);
  cyl(a, 0x328891, 0, -0.583, 0, 0.029, 0.021);
  cyl(a, 0x328891, 0, 0.49, 0, 0.042, 0.048, 0.036);
  ball(a, steel, 0, 0.58, 0, 0.013);
  box(a, steel, 0, -0.123, 0.032, 0.024, 0.066, 0.015, 0.003);
  box(a, brass, 0, -0.154, 0.041, 0.019, 0.018, 0.009, 0.003);
  const pts = [];
  for (let j = 0; j < count; j++) {
    const rows = [];
    for (let k = 0; k <= 10; k++) rows.push(Array.from({ length: 8 }, (_, i) => point(j, i / 7, k / 10)));
    skin(a, fabric, rows);
    path(
      a,
      steel,
      rows.map((row) => row[0]),
      0.007,
      17,
      5
    );
    path(a, edge, rows[10], 0.011, 12, 6);
    path(
      a,
      0x7498a4,
      rows[10].map(([x, y, z]) => [x * 0.998, y + 0.011, z * 0.998]),
      0.0021,
      13,
      4
    );
    rod(a, steel, [0, -0.132, 0], rows[6][0], 0.007);
    const mount = group(a, ...rows[6][0], (j * tau) / count);
    rod(mount, edge, [0, 0.016, -0.041], [0, -0.021, 0.038], 0.01);
    rod(mount, steel, [-0.015, 0, 0], [0.015, 0, 0], 0.009);
    ball(mount, brass, 0.014, 0, 0, 0.005);
    rod(a, edge, rows[9][0], rows[10][0], 0.011);
    ball(a, edge, ...rows[10][0], 0.021, 0.022, 0.021, 8);
    pts.push(rows[10][0]);
    for (let k = 0; k < 20; k++) {
      const pos = point(j, r(0, 1), Math.sqrt(r(0.066, 0.994)));
      const size = r(0.006, 0.018);
      ball(a, waterdrop, ...pos, size, size * 0.836, size * 1.16, 7);
      ball(
        a,
        glow(0xfff9d8),
        pos[0] - 0.002,
        pos[1] + size * 0.845,
        pos[2] + 0.003,
        size * 0.31,
        size * 0.257,
        size * 0.304,
        6
      );
    }
  }
  drips.push({ owner: a, pts, bottom: H });
}
export function afterSchool(root, drips) {
  hardCase(root, -6.348, 2.976, 0.073, 1.564, 0);
  hardCase(root, -7.024, 2.909, 0.043, 1.462, 1);
  umbrella(root, drips);
  cedarSkiff(root);
}
