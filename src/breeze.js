import {
  pi,
  tau,
  group,
  live,
  box,
  cyl,
  rod,
  path,
  ring,
  ball,
  chunk,
  quad,
  skin,
  metal,
  cement,
  rust,
  rope,
  sail,
  white,
  iron,
  brass,
  smooth,
} from './model.js';
import { wind } from './hill.js';
import { H } from './quay.js';
import './light.js';

const cord = rope(0xb96127);
function pennant(root, updates, x, y, z, dx, dz, color, len = 0.633, h = 0.293, moving = false) {
  const top = group(root, x, y, z);
  rod(top, iron, [0, moving ? -0.697 : -0.6, 0], [0, 0.112, 0], 0.012);
  ball(top, brass, 0, 0.143, 0, 0.032);
  for (let height of [0, -h + 0.017]) {
    cyl(top, brass, 0, height, 0, 0.019, 0.021, 0.019, 10);
    ring(top, iron, 0, height - 0.014, 0, 0.019, 0.0038, pi / 2, 0, 12, 5);
  }
  const g = live(top);
  for (let i = 0; i < 12; i++) {
    let a = i / 12,
      b = (i + 1) / 12;
    quad(
      g,
      sail(i === 3 ? 0xffebbb : color),
      [-len * a, -h * a * 0.21, 0],
      [-len * b, -h * b * 0.21, 0],
      [-len * b, -h * (1 - 0.71 * b), 0],
      [-len * a, -h * (1 - 0.71 * a), 0]
    );
  }
  let original;
  updates.push((t) => {
    const m = g.children[0].geometry.attributes.position;
    original ??= m.array.slice();
    const a = wind(moving ? root.position.x : dx, moving ? root.position.z : dz, t);
    g.rotation.y = -0.315 + 0.119 * Math.sin(t * 1.84 + dx) - 0.178 * a - (moving ? root.rotation.y : 0);
    g.rotation.z = 0.241 - 0.227 * a;
    for (let j = 0; j < m.count; j++) {
      const u = -original[j * 3] / len;
      m.setZ(j, 0.144 * u * (-0.064 + Math.sin(t * 5.62 - 7.194 * u + dz)) * (0.41 + a));
      m.setY(j, original[3 * j + 1] + 0.071 * u * Math.sin(3.9 * t - u * 6.82 + dx) * (0.34 + a));
    }
    m.needsUpdate = true;
    g.children[0].geometry.computeVertexNormals();
  });
}
function windsock(root, updates, x, z) {
  const a = group(root, x, H, z);
  box(a, cement(0x919c96), 0, 0.123, 0, 0.536, 0.242, 0.511, 0.018);
  cyl(a, rust(0x778588), 0, 0.348, 0, 0.139, 0.241, 0.091, 12);
  cyl(a, metal(0xcbd5cb), 0, 2.482, 0, 0.051, 4.857, 0.031, 16);
  for (let j = 0; j < 3; j++) cyl(a, iron, 0, 1.709 * j + 0.471, 0, 0.059, 0.058);
  ball(a, brass, 0, 4.941, 0, 0.078);
  for (let d of [-1, 1])
    for (let s of [-1, 1]) {
      cyl(a, iron, 0.167 * d, 0.25, 0.149 * s, 0.028, 0.017, 0.027, 6);
      cyl(a, metal(0xc2c2a4), 0.167 * d, 0.259, 0.149 * s, 0.014, 0.013, 0.013, 8);
    }
  for (let h of [4.613, 4.726, 4.837]) {
    cyl(a, metal(h === 4.726 ? 0xa08a5b : 0x5e6e66), 0, h, 0, 0.059, 0.098, 0.059);
    ring(a, iron, 0, h - 0.031, 0, 0.059, 0.005, pi / 2, 0, 18, 5);
  }
  const g = live(a, 0, 4.731, 0);
  ring(g, iron, -0.364, 0, 0, 0.232, 0.015, 0, pi / 2, 32, 7);
  for (let j = 0; j < 8; j++) {
    const h = (pi * j) / 4;
    const y = 0.229 * Math.sin(h),
      z = 0.229 * Math.cos(h);
    ball(g, brass, -0.364, y, z, 0.021, 0.02, 0.02, 8);
    if (j % 2 === 0) rod(g, 0x6f7062, [0, 0, 0], [-0.36, y, z], 0.008);
  }
  const profile = (u, a, hem = 0) => {
    const fold = 0.0071 * Math.cos(7 * a + 2.6 * u) + 0.0045 * Math.sin(11 * a - 3.7 * u);
    const r = 0.225 - u * 0.126 + fold * smooth(0, 0.24, u) + hem;
    return [-0.365 - u * 1.596, r * Math.sin(a), r * Math.cos(a)];
  };
  const n = 32,
    row = (u, h) => Array.from({ length: n }, (_, j) => profile(u, (tau * j) / n, h));
  for (let j = 0; j < 7; j++) {
    const rows = [0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => row((j + v) / 7));
    skin(g, sail(j % 2 ? 0xfffae6 : 0xef432a), rows, true);
    // Slightly raised sewn overlaps. A double turn of fabric at the tail.
    const e = (j + 1) / 7;
    skin(
      g,
      sail(j % 2 ? 0xe6d8ba : 0xd53921),
      [row(e - 0.008, 0.001), row(e - 0.007, 0.003), row(e, 0.003), row(e)],
      true
    );
  }
  skin(g, sail(0xc93921), [row(1), row(1, -0.005), row(0.985, -0.006)], true);
  for (const a of [0, pi]) {
    const seam = Array.from({ length: 36 }, (_, i) => profile(i / 35, a, 0.0006));
    path(g, sail(0xffcda2), seam, 0.0014, 44, 4);
  }
  let base;
  updates.push((t) => {
    const k = wind(x, z, t);
    g.rotation.y = -0.271 - 0.138 * Math.sin(t * 0.87) - 0.206 * k;
    g.rotation.z = 0.212 * (1 - k) + 0.032 * Math.cos(t * 1.323);
    const geo = g.children[0].geometry,
      pos = geo.attributes.position;
    base ??= pos.array.slice();
    for (let j = 0; j < pos.count; j++) {
      const u = Math.max(0, (-base[3 * j] - 0.365) / 1.596);
      if (!u) continue;
      const y = base[3 * j + 1],
        l = base[3 * j + 2];
      const a = wind(x - 1.38 * u, z - 0.765 * u, t);
      const slack = (1 - a) * u * (1 + 0.28 * Math.sin(5.27 * t - 6.1 * u));
      const breadth = 1 - slack * 0.242;
      const rise = -0.284 * u * u * (1 - a) + (0.071 + 0.056 * a) * u * Math.sin(t * 4.43 - u * 5.2);
      const lateral = (0.067 + 0.089 * a) * u * Math.sin(t * 3.17 - u * 6.3);
      pos.setY(j, y * (1 - slack * 0.063) + rise);
      pos.setZ(j, l * breadth + lateral);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
}
function net(root, updates) {
  const x = -11.456,
    z = 3.357,
    w = 3.091;
  const a = group(root, x, H, z, pi * 0.493);
  const galv = rust(0x637876);
  for (let j of [-1, 1]) {
    box(a, cement(0x88928a), w * 0.5 * j, 0.09, 0, 0.282, 0.18, 0.568, 0.016);
    rod(a, galv, [w * 0.5 * j, 0.12, 0], [w * 0.5 * j, 2.057, 0], 0.031);
    rod(a, galv, [w * 0.5 * j, 0.201, 0.207], [w * 0.5 * j, 0.812, 0], 0.017);
    ball(a, metal(0x748983), w * 0.5 * j, 2.058, 0, 0.042);
  }
  rod(a, galv, [-w * 0.5, 1.936, 0], [w * 0.5, 1.936, 0], 0.029);
  const g = live(a),
    net = rope(0x356d69);
  // Two families of strands share the same knots. A short lashing at the
  // top of each panel leaves room for the corks below the steel crossbar.
  const pt = (i, j) => {
    const u = i / 32,
      v = j / 15;
    return [
      (u - 0.5) * (w - 0.109),
      1.785 - v * 1.341 - (0.071 + 0.182 * v) * Math.sin(u * pi),
      v * (0.069 + 0.042 * Math.sin(u * 21.3 + 2 * v)),
    ];
  };
  for (let j of [-1, 1]) {
    let q = group(a, w * 0.5 * j, 0, 0);
    cyl(q, galv, 0, 0.212, 0, 0.068, 0.068, 0.047, 14);
    box(q, galv, 0, 0.188, 0.205, 0.085, 0.022, 0.097, 0.007);
    for (let d of [-1, 1]) {
      cyl(q, iron, d * 0.082, 0.191, 0, 0.024, 0.022, 0.022, 6);
      cyl(q, galv, 0, 1.935 + 0.042 * d, 0, 0.045, 0.032, 0.047, 12);
    }
  }
  for (let i of [0, 5.5, 11.5, 17.5, 23.5, 29.5, 32]) {
    const [x, y] = pt(i, 0);
    ring(a, bronze(), x, 1.933, 0, 0.041, 0.009, 0, pi / 2, 16, 5);
    for (let d of [-1, 1]) {
      path(
        a,
        cord,
        [
          [x, 1.904, 0.023 * d],
          [x - 0.011 * d, 1.876, 0.011 * d],
          [x, y + 0.034, 0.019 * d],
          [x, y, 0.022 * d],
          [x, y - 0.023, 0],
        ],
        0.007,
        12,
        6
      );
    }
    ring(a, iron, x, y + 0.029, 0, 0.021, 0.006, pi / 2, 0, 14, 5);
  }
  for (let k = 0; k <= 32; k += 2)
    for (let s of [-1, 1]) {
      const pts = [];
      for (let j = 0, i = k; j <= 15 && i >= 0 && i <= 32; j++, i += s) pts.push(pt(i, j));
      if (pts.length > 1) path(g, net, pts, 0.0079, pts.length * 2, 4);
    }
  for (let k = 2; k < 15; k += 2)
    for (let s of [-1, 1]) {
      const pts = [];
      for (let j = k; j <= 15; j++) pts.push(pt(s < 0 ? 32 + k - j : j - k, j));
      path(g, net, pts, 0.0079, pts.length * 2, 4);
    }
  for (let i = 0; i <= 32; i++)
    for (let j = i % 2; j <= 15; j += 2) {
      chunk(g, 0x275955, ...pt(i, j), 0.013, 0.016, 0.013);
    }
  for (let i of [0, 32])
    path(
      g,
      net,
      Array.from({ length: 16 }, (_, j) => pt(i, j)),
      0.012,
      19
    );
  for (let k of [0, 15]) {
    path(
      g,
      k === 0 ? cord : net,
      Array.from({ length: 33 }, (_, i) => pt(i, k)),
      0.0142,
      48,
      6
    );
    for (let i = 0; i < 11; i++) {
      const q = pt(i * 3 + 1, k);
      if (k === 0) {
        const cork = group(g, ...q);
        cork.rotation.z = -0.083 * Math.cos(i * 0.315);
        const col = i % 3 ? 0xf97724 : white;
        ball(cork, metal(col), 0, 0, 0, 0.095, 0.081, 0.081, 16);
        ring(cork, metal(i % 3 ? 0xc36225 : 0x9da996), 0, 0, 0, 0.08, 0.0036, 0, pi / 2, 20, 5);
        for (let sign of [-1, 1]) {
          rod(cork, 0x6f5439, [0.084 * sign, 0, 0], [0.102 * sign, 0, 0], 0.028, 0.024, 10);
          ring(cork, brass, 0.101 * sign, 0, 0, 0.02, 0.0038, 0, pi / 2, 12, 5);
        }
      } else {
        cyl(g, 0x4e5859, q[0], q[1] - 0.023, q[2], 0.026, 0.075, 0.027, 9);
        cyl(g, bronze(), q[0], q[1] - 0.058, q[2], 0.027, 0.011, 0.028, 9);
      }
    }
  }
  let original;
  updates.push((t) => {
    const k = wind(x, z, t),
      pos = g.children[0].geometry.attributes.position;
    original ??= pos.array.slice();
    for (let i = 0; i < pos.count; i++) {
      const px = original[3 * i],
        y = original[3 * i + 1],
        u = Math.max(0, (1.693 - y) / 1.51);
      const breeze =
        0.044 * Math.sin(2.53 * t + 5.51 * px - u * 3.04) +
        k * (0.213 + 0.075 * Math.sin(t * 4 + px * 3.5 - u * 2.1));
      pos.setZ(i, original[3 * i + 2] - u * breeze);
      pos.setY(i, y + 0.18 * u * breeze);
    }
    pos.needsUpdate = true;
  });
}
function bronze() {
  return rust(0x755734);
}
export function breeze(root, updates, vessels) {
  windsock(root, updates, -10.872, 1.331);
  net(root, updates);
  pennant(root, updates, 8.46, 2.943, -4.878, 8.46, -4.878, 0xf14527, 0.88, 0.327);
  rod(root, metal(0x6c8785), [8.46, 1.314, -4.878], [8.46, 2.539, -4.878], 0.019);
  for (let [i, m] of vessels.entries()) {
    if (i < 3)
      pennant(
        m,
        updates,
        i === 2 ? 0.104 : -0.561,
        2.903,
        -0.554,
        m.position.x,
        m.position.z,
        i === 1 ? 0xe7442a : 0xf3a51d,
        0.635,
        0.265,
        true
      );
  }
}
