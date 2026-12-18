import { hydrangea, seasideDaisy, bank, morningGlories } from './flowers.js';
import { slope, margins, turf } from './groundcover.js';
import { summerBell } from './bell.js';
import { furnish } from './homes.js';
import {
  T,
  V,
  pi,
  tau,
  part,
  geometry,
  group,
  live,
  box,
  cyl,
  rod,
  path,
  sag,
  ring,
  ball,
  quad,
  triangle,
  metal,
  cement,
  wood,
  rope,
  leaf,
  rock,
  paint,
  label,
  iron,
  brass,
  sides,
  rng,
  smooth,
} from './model.js';
import { plant, roof } from './architecture.js';
import { H } from './quay.js';
import { U } from './light.js';

export function wind(x, z, t) {
  const d = x + z * 0.54 - U.gust.value;
  return 0.145 + 0.855 * (1 - smooth(0, 4.45, Math.abs(d)));
}
const oak = wood(0x675042),
  bark = paint(0x684b38, 72);
const palettes = [
  [0x215948, 0x347749, 0x549737, 0x82b736, 0xb2d742, 0xd3e956],
  [0x205b51, 0x297951, 0x419641, 0x6bab3d, 0x96c33d, 0xcde850],
  [0x285339, 0x4f8034, 0x6b9d2d, 0x99bd36, 0xc1de41, 0xe2ef70],
];
function frond(p, c, x, y, z, w, h, ang, tilt) {
  const a = group(p, x, y, z, ang);
  a.rotation.x = tilt;
  const v0 = [0, 0, 0],
    vt = [0, h * 0.6, h],
    mid = [0, h * 0.49, 0.43 * h];
  quad(a, c, v0, [-w, h * 0.31, 0.45 * h], vt, mid);
  quad(a, c, v0, mid, vt, [w, h * 0.27, 0.38 * h]);
}
// Small folded lozenges on the silhouette, with a lighter sunlit face.
function leafCluster(g, shade, x, y, z, azimuth, b, length, w) {
  const axis = V(Math.sin(azimuth) * Math.cos(b), Math.sin(b), Math.cos(azimuth) * Math.cos(b));
  const side = V(Math.cos(azimuth), 0.13, -Math.sin(azimuth)).normalize();
  const normal = V().crossVectors(axis, side).normalize();
  const pt = (along, across, elev) =>
    V(x, y, z)
      .addScaledVector(axis, length * along)
      .addScaledVector(side, w * across)
      .addScaledVector(normal, w * elev)
      .toArray();
  const base = pt(-0.316, 0, 0),
    tip = pt(1, 0, -0.092),
    middle = pt(0.45, 0, 0.29);
  for (let s of sides) {
    const left = pt(0.347, s, 0.012),
      right = pt(0.764, 0.677 * s, 0.06);
    triangle(g, shade, base, left, middle);
    quad(g, shade, left, right, tip, middle);
  }
}
// A tiered sprig, modelled once in a local tangent frame. Broad blades
// scallop the outline of the green masses without stippling their centres.
function makeSprig(seed) {
  const r = rng(seed),
    points = [],
    faces = [],
    uv = [];
  for (let i = 0; i < 11; i++) {
    const row = i < 4 ? 0 : i < 8 ? 1 : 2;
    const along = i - 4 * row - (row === 2 ? 1 : 1.5);
    const t = along * 0.546 + r(-0.581, 0.521) + row * 0.096,
      x = Math.sin(t),
      y = Math.cos(t);
    const index = points.length;
    const spread = 1.318 - 0.24 * row,
      reach = r(0.811, 1.295);
    const arch = r(0.416, 0.916) + 0.135 * row,
      stem = -0.46 + 0.227 * row;
    const w = r(0.267, 0.485),
      tilt = r(-0.297, 0.287);
    const offset = along * 0.469 + r(-0.16, 0.16);
    function pt(u, v, k) {
      const a = spread * u * reach,
        b = v * w;
      points.push([
        offset * (1 - u * 0.66) + x * a + y * b,
        0.245 - row * 0.442 + y * a - x * b,
        stem * (1 - u) + arch * u + 0.273 * Math.sin(pi * u) + b * tilt + k,
      ]);
      uv.push([v * 0.5 + 0.5, u]);
    }
    pt(0, 0, 0);
    pt(0.417, -1, 0);
    pt(0.758, -0.737, -0.053);
    pt(1, 0, 0.012);
    pt(0.748, 0.544, -0.067);
    pt(0.361, 1, -0.044);
    pt(0.474, 0, 0.085);
    for (let j = 0; j < 6; j++) faces.push(index + 6, index + j, index + ((j + 1) % 6));
  }
  return geometry(points, faces, uv);
}
const mound = new T.SphereGeometry(1, 17, 11);
{
  const pos = mound.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const a =
      0.978 +
      0.062 * Math.sin(6.491 * x + 0.451 * y) * Math.sin(5.6 * z + 2.711 * x) +
      0.058 * Math.cos(7.853 * y + 0.771 * z) * Math.cos(6.51 * x + 2.64 * z);
    pos.setXYZ(i, x * a, y * a, z * a);
  }
  mound.computeVertexNormals();
}
const sprigs = [makeSprig(138), makeSprig(332), makeSprig(615)],
  outward = V(0, 0, 1);
function spray(g, r, x, y, z, w, h, d, shade, pal, count = 17) {
  // An irregular inner mass, a sun-facing cap, and little sprays at its silhouette
  const sc = (i) => leaf(pal[Math.max(0, Math.min(5, i))]);
  const covered = [];
  const m = part(g, paint(sc(shade).c, 42), mound, x, y, z, w, h, d);
  m.rotation.set(r(-0.23, 0.23), r(0, 6), r(-0.27, 0.27));
  for (let i = 0; i < count; i++) {
    const t = r(0, tau),
      b = r(-0.6, 1),
      s = Math.sqrt(1 - b * b),
      dx = Math.cos(t) * s,
      dz = Math.sin(t) * s;
    const size = r(0.189, 0.421);
    covered.push([V(dx, b, dz), size]);
    const u = x + dx * w * 0.912,
      v = y + b * h * 0.92,
      f = z + dz * d * 0.912;
    const hue = shade + Math.round((b * 0.52 + dz * 0.16 - dx * 0.38) * 1.6 + r(-0.66, 0.69));
    const sy = h * size * r(0.7, 1.2),
      pitch = r(-0.45, 0.45),
      roll = r(-0.68, 0.68);
    const c = sc(hue);
    const m = part(g, paint(c.c, 41), sprigs[i % 3], u, v, f, w * size, sy, d * size);
    m.quaternion.setFromUnitVectors(outward, V(dx, b + 0.15, dz).normalize());
    m.rotateZ(roll - 0.313 * t);
    m.rotateX(pitch * 0.748);
    ball(g, c, u, v, f, w * size * 0.642, sy * 0.658, d * size * 0.639, 6);
    if (i % 2 === 0) {
      for (let j = -1; j <= 1; j++) {
        const width = w * r(0.052, 0.121),
          len = h * r(0.13, 0.341),
          roll = r(-0.39, 0.54);
        const c = sc(hue + (j === 1 ? 1 : 0) + (i % 3 === 0 ? -1 : 0));
        leafCluster(
          g,
          c,
          u + dx * w * size * 0.656,
          v + (b + 0.139) * h * size * 0.811,
          f + dz * d * size * 0.656,
          pi / 2 - t + j * 0.826,
          b * 0.788 + roll,
          len,
          width
        );
      }
    }
  }
  // Cover the underside too. A downward-facing fan catches the warm
  // reflected light on a few tips without turning the shadow into dots.
  const back = rng(Math.floor(x * 3297245 + y * 12889 + z * 4254 + d * 6966));
  const below = count < 20 ? 9 : 12;
  for (let j = 0; j < below; j++) {
    const b = -0.2 - (0.79 * (j + 0.5)) / below,
      t = 2.4 * j + back(-0.262, 0.361) + y * 5.628;
    const s = Math.sqrt(1 - b * b),
      dx = Math.cos(t) * s,
      dz = Math.sin(t) * s;
    const size = back(0.194, 0.294),
      c = sc(shade + (j % 5 === 1 ? 0 : -1));
    const q = part(
      g,
      paint(c.c, 41),
      sprigs[j % 3],
      x + dx * w * 0.961,
      y + b * h * 0.931,
      z + dz * d * 0.963,
      w * size,
      h * size * 0.783,
      d * size * 0.938
    );
    q.quaternion.setFromUnitVectors(outward, V(dx, b, dz).normalize());
    q.rotateZ(t + back(-0.731, 0.531));
    q.rotateX(back(-0.29, 0.23));
    covered.push([V(dx, b, dz), size]);
  }
  // Fill the largest bare patches with smaller sprays. The second rank
  // is laid tangentially, leaving the large shadow masses legible.
  const gaps = [];
  for (let i = 0; i < 63; i++) {
    const v = 1 - (2 * (i + 0.5)) / 63,
      a = 2.399963 * i + y * 3.7;
    const dir = V(Math.sin(a) * Math.sqrt(1 - v * v), v, Math.cos(a) * Math.sqrt(1 - v * v));
    const room = covered.reduce((m, [other, l]) => Math.min(m, dir.distanceTo(other) - l * 0.87), 2);
    if (room > 0.171) gaps.push({ dir, room });
  }
  const placed = [];
  for (const { dir, room } of gaps.sort((a, b) => b.room - a.room)) {
    if (placed.some((p) => p.distanceTo(dir) < 0.476)) continue;
    const k = Math.min(0.242, 0.119 + room * 0.22);
    const { x: dx, y: dy, z: dz } = dir;
    const c = sc(shade + Math.round(0.72 * dy - 0.51 * dx + back(-0.564, 0.312)));
    const tuft = part(
      g,
      paint(c.c, 41),
      sprigs[placed.length % 3],
      x + dx * w * 0.986,
      y + dy * h * 0.966,
      z + dz * d * 0.983,
      w * k,
      h * k,
      d * k * 0.821
    );
    tuft.quaternion.setFromUnitVectors(outward, dir);
    tuft.rotateZ(back(0, tau));
    placed.push(dir);
    if (placed.length >= (count < 20 ? 8 : 6)) break;
  }
}
function tree(a, updates, r, x, y, z, size = 1, palette = 0, bend) {
  const p = group(a, x, y, z, r(-0.3, 0.3));
  p.scale.setScalar(size);
  const pal = palettes[palette];
  rod(p, bark, [0, -0.056, 0], [0.086, 1.282, 0.035], 0.159, 0.112, 9);
  rod(p, bark, [0.086, 1.182, 0.035], [-0.182, 2.183, -0.127], 0.118, 0.053, 9);
  for (let i = 0; i < 5; i++) {
    const t = (tau * i) / 5;
    rod(p, bark, [0.027, 0.306, 0], [0.295 * Math.sin(t), -0.016, 0.295 * Math.cos(t)], 0.086, 0.039);
  }
  for (const s of sides) {
    const y = s < 0 ? 0.821 : 0.623;
    rod(p, bark, [0.027, y, 0], [0.35 * s, y + 0.491, 0.119 * s], 0.075, 0.043, 9);
    rod(p, bark, [0.35 * s, y + 0.485, 0.119 * s], [0.493 * s, y + 0.924, 0.343 * s], 0.047, 0.021, 8);
    rod(p, bark, [0.35 * s, y + 0.485, 0.119 * s], [0.374 * s, y + 0.901, -0.241 * s], 0.044, 0.014, 7);
  }
  const crown = live(p, 0, 1.027, 0);
  // The crowns above the stepped lane lean away from the roof tiles. Turn
  // the offset into the local frame so that a gust still pivots at the fork.
  if (bend) {
    const [dx, dz, sx, sz] = bend;
    const b = V(dx, 0, dz).applyAxisAngle(V(0, 1, 0), -p.rotation.y);
    crown.position.add(b);
    crown.scale.set(sx, 1, sz);
    const fork = [b.x + 0.051 * sx, 1.011, b.z - 0.013 * sz];
    const knee = [0.035 + b.x * 0.719, 0.804, b.z * 0.615];
    rod(p, bark, [0.032, 0.495, 0.013], knee, 0.116, 0.093, 11);
    ball(p, bark, ...knee, 0.096, 0.094, 0.096, 11);
    rod(p, bark, knee, fork, 0.093, 0.079, 11);
    ball(p, bark, ...fork, 0.081, 0.089, 0.081, 11);
    rod(p, bark, fork, [b.x, 1.429, b.z], 0.076, 0.068, 10);
    for (let s of sides)
      rod(p, bark, [b.x, 1.342, b.z], [b.x + 0.18 * s, 1.607, b.z + 0.13 * s], 0.069, 0.036, 8);
  }
  rod(crown, bark, [0.051, bend ? -0.017 : -0.069, -0.013], [0.051, 1.135, -0.013], 0.073, 0.056, 8);
  for (let i = 0; i < 9; i++) {
    let t = i * 2.4,
      h = r(0.591, 1.03) + i * 0.079,
      w = 0.744 - 0.025 * i,
      dx = Math.cos(t) * w,
      dz = Math.sin(t) * w;
    rod(crown, bark, [0.051, h - 0.661, -0.013], [dx, h, dz], 0.082, 0.032, 7);
    const v = r(0.437, 0.677);
    spray(crown, r, dx, h + 0.132, dz, v, v * 0.94, v, i < 3 ? 1 : i < 7 ? 2 : 3, pal, 23);
  }
  for (let i = 0; i < 3; i++) {
    const v = r(0.597, 0.823);
    spray(
      crown,
      r,
      r(-0.33, 0.255),
      1.674 + 0.135 * i,
      r(-0.26, 0.32),
      v,
      v * 0.816,
      v,
      i === 2 ? 4 : 3,
      pal,
      26
    );
  }
  const shift = r(0, tau);
  updates.push((t) => {
    const b = wind(x, z, t);
    crown.rotation.z = b * (0.047 + 0.028 * Math.sin(t * 3.1 + shift)) + 0.006 * Math.sin(t * 1.9 + shift);
    crown.rotation.x = 0.034 * b * Math.cos(t * 2.25 + shift);
  });
}
function shrubs(a, r, x, y, z, w, h, pal = 0) {
  const g = group(a, x, y, z);
  for (let j = 0; j < 5; j++) {
    const u = 2.4 * j,
      s = r(0.38, 0.68);
    spray(
      g,
      r,
      w * 0.48 * Math.cos(u),
      h * (0.318 + j * 0.107),
      w * 0.361 * Math.sin(u),
      w * s,
      h * s,
      w * s,
      j === 4 ? 4 : 2 + (j % 2),
      palettes[pal]
    );
  }
}
function tvAerial(g, x, y, z) {
  const zinc = metal(0x768784);
  rod(g, zinc, [x, y - 0.327, z], [x, y + 1.14, z], 0.016, 0.012);
  for (let h of [0.855, 1.121]) {
    rod(g, zinc, [x - 0.367, y + h, z], [x + 0.431, y + h, z], 0.008);
    for (let j = 0; j < 6; j++)
      rod(g, zinc, [x - 0.321 + j * 0.13, y + h, z - 0.128], [x - 0.321 + j * 0.13, y + h, z + 0.13], 0.007);
  }
  for (let s of sides) rod(g, 0x61615a, [x, y + 0.37, z], [x + s * 0.391, y - 0.133, z], 0.006);
}
function dwelling(root, x, y, z, ry, c, trim, k = 1, updates) {
  const a = group(root, x, y, z, ry);
  a.scale.setScalar(k);
  const w = 3.036,
    d = 2.435,
    eave = 1.94;
  box(a, cement(0xa4a99b), 0, 0.136, 0, w + 0.064, 0.274, d + 0.141, 0.017);
  furnish(a, trim, k < 0.9 ? 0 : k < 0.913 ? 1 : 2, updates);
  for (let s of sides) {
    const f = group(a, 0, 0, 0, s === 1 ? 0 : pi);
    box(f, wood(0x937154), 0, 0.229, d / 2 + 0.146, w, 0.089, 0.362);
    const side = group(a, (w / 2 + 0.011) * s, 0, 0, (s * pi) / 2);
    triangle(side, cement(0xe0dbc1), [-d / 2, 1.921, 0], [d / 2, 1.921, 0], [0, 2.827, 0]);
    box(side, oak, 0, 1.892, 0, d, 0.091, 0.083);
    box(side, oak, 0, 2.3, 0, 0.079, 0.719, 0.071);
    for (let j = 0; j < 4; j++) box(side, 0x7e7059, 0, 2.082 + j * 0.072, 0.051, 0.33, 0.04, 0.067);
  }
  roof(a, 3.358, 3.019, eave, 0.916, c, trim, true);
  tvAerial(a, -0.783, 2.951, 0.039);
  box(a, cement(0xbabaac), -0.803, 0.103, 1.488, 0.95, 0.19, 0.262);
  plant(a, 1.258, 0.269, 1.441, 0.59);
  // Hinged post box, name plaque, sliding door pull and seasonal glass bell.
  const door = group(a, -0.785, 0, 1.296);
  box(door, metal(0x4c5150), 0.288, 0.903, 0.042, 0.039, 0.202, 0.035, 0.005);
  path(
    door,
    brass,
    [
      [0.288, 0.839, 0.056],
      [0.288, 0.86, 0.084],
      [0.288, 0.979, 0.084],
      [0.288, 0.997, 0.056],
    ],
    0.009
  );
  const mail = group(a, -1.315, 0.88, 1.304);
  box(mail, metal(0x9b4534), 0, 0, 0, 0.277, 0.293, 0.151, 0.017);
  box(mail, metal(0xbe5334), 0, 0.158, 0, 0.324, 0.031, 0.206, 0.005).rotation.x = 0.148;
  box(mail, 0x422f26, 0, 0.093, 0.083, 0.197, 0.032, 0.016);
  label(mail, '〒', null, '#f9e9ce', 0, -0.026, 0.087, 0.137, 0.113);
  const woodsign = group(a, -1.315, 1.25, 1.242);
  box(woodsign, wood(0x76563e), 0, 0, 0, 0.216, 0.101, 0.031);
  label(
    woodsign,
    ['坂 本', '宮 野', '高 木'][k < 0.9 ? 0 : k < 0.913 ? 1 : 2],
    null,
    '#efd8b0',
    0,
    0,
    0.018,
    0.166,
    0.072
  );
  summerBell(a, k < 0.9 ? 0 : k < 0.913 ? 1 : 2, updates, wind, x, z);
  for (let s of sides) {
    const rear = group(a, s * 1.555, 0.512, 0, (s * pi) / 2);
    box(rear, metal(0x758585), 0, 0.257, 0, 0.243, 0.44, 0.104, 0.012);
    box(rear, metal(0x516267), 0, 0.284, 0.061, 0.139, 0.084, 0.016);
    for (let j = 0; j < 3; j++) box(rear, 0x42595c, 0, 0.148 + 0.021 * j, 0.057, 0.178, 0.012, 0.015);
    path(
      rear,
      0x516366,
      [
        [0, 0.031, 0],
        [0, -0.13, 0],
        [0.213, -0.228, 0],
        [0.37, -0.25, 0],
        [0.37, -0.507, 0],
      ],
      0.014
    );
  }
  return a;
}
function rockFace(a, r, x, z, w, depth, y, ry = 0) {
  const g = group(a, x, H, z, ry);
  box(g, rock(0x858e84), 0, (y - H) * 0.5, -depth / 2, w, y - H, depth);
  box(g, turf, 0, y - H, 0.043 - depth / 2, w + 0.027, 0.079, depth + 0.065, 0.016);
  for (let [xx, zz, len, angle] of [
    [0, 0, w, 0],
    [w / 2, -depth / 2, depth, pi / 2],
    [-w / 2, -depth / 2, depth, -pi / 2],
    [0, -depth, w, pi],
  ]) {
    const f = group(g, xx, 0, zz, angle);
    let k = Math.ceil((y - H) / 0.441),
      h = (y - H) / k;
    for (let i = 0; i < k; i++) {
      let n = Math.ceil(len / 0.633),
        left = -len / 2;
      for (let j = 0; j < n; j++) {
        let right = j === n - 1 ? len / 2 : -len / 2 + (len * (j + 1 + r(-0.26, 0.26))) / n;
        box(
          f,
          rock(r.pick([0x8a9185, 0x898873, 0x9c9986, 0x888e7e, 0xa5a192])),
          (left + right) / 2,
          h * (i + 0.5),
          0.017,
          right - left - 0.011,
          h - 0.014,
          r(0.058, 0.109),
          0.028
        );
        left = right;
      }
    }
  }
}
export function hillside(root, east, updates) {
  const a = group(root),
    r = rng(3838);
  rockFace(a, r, -8.49, -7.235, 6.77, 4.629, 3.995);
  rockFace(a, r, -9.49, -3.341, 4.731, 3.85, 2.698);
  // Stepped lane and flanking handrail
  const stairX = -6.351;
  for (let j = 0; j < 15; j++) {
    const y = H + (j + 1) * 0.18,
      z = -3.022 - j * 0.302;
    box(a, cement(0xc0c6b9), stairX, (H + y) / 2, z, 1.132, y - H, 0.304);
    box(a, cement(0xe2ded1), stairX, y - 0.043, z + 0.023, 1.161, 0.088, 0.339, 0.007);
    for (let side of sides) {
      const x = stairX + side * 0.5;
      if (j % 3 === 1 && (side > 0 || j !== 7)) {
        cyl(a, metal(0x829595), x, y + 0.014, z, 0.062, 0.028);
        rod(a, iron, [x, y, z], [x, y + 0.694, z], 0.022);
      }
      if (side > 0 || j !== 7)
        box(
          a,
          cement(0xb5b6ac),
          stairX + side * 0.592,
          (H + y + 0.097) * 0.5,
          z,
          0.084,
          y - H + 0.097,
          0.296,
          0.009
        );
    }
  }
  for (let side of sides) {
    let x = stairX + side * 0.5;
    const foot = [
      [x, 1.514, -2.884],
      [x, 2.101, -2.889],
      [x, 2.398, -3.324],
    ];
    const head = [
      [x, 4.545, -6.949],
      [x, 4.749, -7.28],
      [x, 4.744, -7.497],
      [x, 4.071, -7.514],
    ];
    if (side > 0) path(a, metal(0x608385), [...foot, ...head], 0.032, 30);
    else {
      path(
        a,
        metal(0x608385),
        [...foot, [x, 2.935, -4.223], [x, 3.136, -4.595], [x, 3.117, -4.696], [x, 2.417, -4.706]],
        0.032,
        20
      );
      path(
        a,
        metal(0x608385),
        [[x, 3.002, -5.591], [x, 3.681, -5.603], [x, 3.861, -5.775], [x, 4.009, -6.059], ...head],
        0.032,
        23
      );
    }
  }
  slope(a, H, r);
  margins(a, east);
  morningGlories(a);
  dwelling(a, -10.141, 4.029, -10.114, -0.049, 0x445760, 0x344651, 0.912, updates);
  dwelling(a, -6.831, 4.029, -10.058, 0.031, 0xba5b3a, 0x90432e, 0.914, updates);
  dwelling(a, -9.435, 2.739, -5.815, 0.134, 0x3b515b, 0x2f424c, 0.874, updates);
  for (const [x, y, z, sc, pal, bend] of [
    [-11.138, 4.046, -7.698, 0.852, 0, [0, 0.19, 1, 0.853]],
    [-8.462, 4.034, -7.62, 0.614, 1],
    [-5.907, 4.017, -8.009, 0.539, 2, [0.047, 0.25, 0.96, 0.717]],
    [-11.416, 2.765, -4.336, 0.92, 1, [-0.067, 0.685, 0.616, 0.626]],
    [-10.279, 2.748, -3.75, 0.757, 2, [0.013, 0.419, 0.952, 0.754]],
    [-7.541, 2.745, -3.977, 0.687, 0, [0.075, 0.212, 0.921, 0.88]],
    [-8.876, H, -2.553, 0.679, 1],
    [10.517, H, -10.36, 1.046, 1],
    [8.599, H, -10.582, 0.902, 0],
  ])
    tree(x > 0 ? east : a, updates, r, x, y, z, sc, pal, bend);
  for (const [x, y, z, w, h, pal = 0] of [
    [-11.43, 2.765, -3.658, 0.609, 0.713],
    [-7.639, 2.711, -3.624, 0.657, 0.946],
    [-7.288, H, -2.374, 0.573, 1.024],
    [-7.874, H, -2.467, 0.772, 0.726, 2],
    [-10.711, H, -2.644, 0.821, 0.782],
    [-11.488, H, -2.112, 0.422, 0.687, 2],
    [-9.268, 4.053, -7.884, 0.502, 0.536],
    [-5.551, 4.025, -8.367, 0.393, 0.471],
    [9.498, H, -9.104, 0.744, 0.677, 1],
    [10.764, H, -9.111, 0.659, 0.841],
    [11.427, H, -9.39, 0.448, 0.555, 2],
    [8.499, H, -8.752, 0.582, 0.614, 1],
    [7.326, H, -10.01, 0.548, 0.79],
  ])
    shrubs(x > 0 ? east : a, r, x, y, z, w, h, pal);
  bank(a, H);
  for (let j = 0; j < 18; j++) {
    const x = 8.036 + 0.198 * j + r(-0.071, 0.071),
      z = r(-8.51, -8.055);
    const color = r.pick([0xfffbf1, 0xc9dcff, 0xbaace9, 0xe9edff]);
    seasideDaisy(east, x, H + 0.077, z, r(0.045, 0.096), color, r(-1.448, 1.423));
  }
  box(east, cement(0xb8b6aa), 9.537, H + 0.084, -7.865, 4.351, 0.172, 0.151, 0.018);
  garden(a, east);
  const drain = group(a, -5.662, H, -4.255);
  box(drain, 0x304048, 0, 0.004, 0, 0.109, 0.013, 2.84);
  for (let j = 0; j < 39; j++) box(drain, metal(0x8f9992), 0, 0.013, -1.368 + j * 0.072, 0.114, 0.013, 0.044);
}

// The middle house is reached from the eighth stair. The upper two share a
// short strip of flagstones between the hydrangeas, with a rope to the drop.
function garden(a, east) {
  const r = rng(605);
  const top = 4.035,
    low = 2.738;
  const lower = [
    [-10.059, -4.253],
    [-9.719, -4.087],
    [-9.335, -4.017],
    [-8.95, -4.042],
    [-8.565, -4.088],
    [-8.193, -4.134],
    [-7.956, -4.428],
    [-7.889, -4.788],
    [-7.797, -5.129],
    [-7.441, -5.161],
    [-7.064, -5.149],
  ];
  const upper = [
    [-11.019, -8.511],
    [-10.742, -8.263],
    [-10.373, -8.175],
    [-10.013, -8.186],
    [-9.634, -8.187],
    [-9.271, -8.298],
    [-8.923, -8.303],
    [-8.563, -8.311],
    [-8.191, -8.278],
    [-7.816, -8.267],
    [-7.474, -8.364],
    [-7.17, -8.169],
    [-6.928, -7.869],
    [-6.628, -7.612],
    [-6.298, -7.463],
  ];
  function slabs(points, h) {
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i];
      const [tx, tz] = points[Math.min(points.length - 1, i + 1)];
      const f = group(a, x, h + 0.012, z, -Math.atan2(tz - z, tx - x) + r(-0.13, 0.13));
      const c = cement(r.pick([0xb8ac97, 0xc6bcac, 0xbab8a8, 0xa3aea1]));
      box(f, c, 0, -0.005, 0, r(0.273, 0.323), 0.068, r(0.324, 0.41), 0.033);
      if (i % 3 === 0) box(f, cement(0x9b9f8a), 0.019, -0.014, 0.224, 0.198, 0.064, 0.072, 0.014);
    }
  }
  slabs(lower, low);
  slabs(upper, top);
  box(a, rock(0x8a8d75), -7.053, 2.058, -5.14, 0.27, 1.358, 0.813, 0.02);
  box(a, cement(0xbcbaa5), -7.035, 2.716, -5.14, 0.34, 0.082, 0.713, 0.011);
  for (let [y, x, z, n] of [
    [top, -11.702, -7.357, 5],
    [low, -11.664, -3.414, 5],
  ]) {
    const posts = [];
    for (let i = 0; i <= n; i++) {
      const xx = x + i * 0.834;
      cyl(a, wood(i % 2 ? 0x7e6141 : 0x967455), xx, y + 0.209, z, 0.047, 0.453, 0.044, 9);
      cyl(a, wood(0xc39a6c), xx, y + 0.441, z, 0.043, 0.012, 0.045, 9);
      for (let j = 0; j < 2; j++)
        ring(a, rope(0xb89d6b), xx, y + 0.325 + j * 0.026, z, 0.052, 0.012, pi / 2, 0, 10, 5);
      const q = [xx, y + 0.337, z];
      if (i > 0) sag(a, rope(0xbfaa7a), posts.at(-1), q, 0.113, 0.012, 10);
      posts.push(q);
    }
  }
  const bed = group(east, 9.552, H, -9.861);
  box(bed, paint(0x67893e, 55), 0, 0.042, 0, 4.203, 0.079, 3.769, 0.031);
  for (let s of sides) {
    for (let i = 0; i < 8; i++)
      box(bed, cement(0xb7b6a7), s * 2.093, 0.081, (i - 3.5) * 0.47, 0.129, 0.172, 0.455, 0.011);
  }
  for (let j = 0; j < 9; j++)
    box(bed, cement(0xb9b5a9), (j - 4) * 0.476, 0.081, -1.872, 0.464, 0.167, 0.122, 0.012);
  // Hydrangea florets in three shades, over a darker leafy rosette.
  function bloom(x, y, z, k) {
    const hue = r.pick([
      [0x7576c6, 0x9eabf9, 0xd5dfff],
      [0x5080b7, 0x6ab9ed, 0xb5e0ff],
      [0xbb79ac, 0xe099c5, 0xffd7e2],
    ]);
    hydrangea(x > 0 ? east : a, x, y === H ? H + 0.136 : y, z, k, r(0, tau), hue);
  }
  for (const [x, y, z] of [
    [-11.459, low, -3.892],
    [-10.779, low, -4.12],
    [-9.165, low, -3.781],
    [-8.981, low, -3.691],
    [-8.327, low, -3.665],
    [-7.438, low, -5.789],
    [-7.439, low, -6.199],
    [-7.081, top, -7.473],
    [-7.63, top, -7.704],
    [-9.438, top, -7.682],
    [-10.221, top, -7.621],
    [-11.484, top, -8.697],
    [-7.929, H, -1.616],
    [-8.327, H, -1.634],
    [-9.573, H, -1.759],
    [8.136, H + 0.076, -8.341],
    [9.316, H + 0.076, -8.136],
    [9.781, H + 0.076, -8.272],
    [10.508, H + 0.076, -8.311],
    [11.311, H + 0.076, -8.342],
    [11.281, H + 0.076, -11.425],
    [8.212, H + 0.076, -11.19],
    [8.838, H + 0.076, -11.242],
  ]) {
    bloom(x, y, z, r(0.764, 1.166));
  }
  for (const [x0, x1, y, z0, z1, n, walk] of [
    [-11.725, -7.186, low, -4.58, -3.38, 119, lower],
    [-11.747, -5.271, top, -8.746, -7.284, 137, upper],
    [7.558, 11.57, H + 0.081, -11.58, -8.098, 237, []],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = r(x0, x1),
        z = r(z0, z1);
      if (walk.some(([k, j]) => Math.hypot(k - x, j - z) < 0.242)) continue;
      const h = r(0.052, 0.202);
      for (let j = 0; j < 6; j++) {
        const b = j * 2.392,
          k = r(0.46, 1.136) * h;
        const c = leaf(r.pick([0x598737, 0x95b74f, 0x9ec24f, 0x64843b, 0x498938]));
        const w = r(0.018, 0.034);
        triangle(
          x > 0 ? east : a,
          c,
          [x - w, y, z],
          [x + w * 0.567, y, z + w * 0.2],
          [x + k * 0.596 * Math.sin(b), y + k, z + k * 0.631 * Math.cos(b)]
        );
      }
      if (i % 9 === 0)
        ball(x > 0 ? east : a, r.pick([0xfff8d1, 0xefd658]), x, y + h, z, 0.022, 0.014, 0.02, 6);
    }
  }
  function creeper(x, y, z, ry) {
    const g = group(a, x, y, z, ry);
    for (let i = 0; i < 9; i++) {
      const start = r(-0.32, 0.32),
        len = r(0.267, 1.154),
        pts = [
          [start, 0.023, -0.14],
          [start, 0.025, 0.03],
        ];
      for (let j = 1; j <= 7; j++) {
        const q = [
          start + 0.047 * Math.sin(j + start * 7),
          (-len * j) / 7,
          0.058 + 0.021 * Math.sin(j * 0.74),
        ];
        pts.push(q);
        const size = r(0.041, 0.117) * (0.98 - (0.34 * j) / 7);
        frond(
          g,
          leaf(r.pick([0x477438, 0x66963a, 0x799839, 0x7aa852, 0x426b3a])),
          ...q,
          size * 0.41,
          size,
          j % 2 ? 0.865 : -0.92,
          1.335
        );
      }
      path(g, 0x627139, pts, 0.006, 16, 4);
    }
  }
  for (let [x, y, z, k] of [
    [-9.38, low, -3.259, 0],
    [-7.164, low, -6.312, 1],
    [-7.802, top, -7.163, 0],
    [-11.932, top, -9.663, -1],
    [-11.914, low, -5.483, -1],
    [-5.032, top, -10.833, 1],
    [-7.793, top, -11.948, 2],
    [-10.89, top, -11.94, 2],
  ])
    creeper(x, y, z, (k * pi) / 2);
}
