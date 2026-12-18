import {
  T,
  V,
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
  skin,
  revolve,
  metal,
  tide,
  rust,
  wood,
  rope,
  paint,
  art,
  text,
  iron,
  brass,
  sides,
  rng,
  mix,
  smooth,
} from './model.js';
import { H, west, north } from './quay.js';
import { wallFender } from './fenders.js';
import { cleat } from './fittings.js';
import { swell, seabedHeight } from './sea.js';
import { sailing, crossedWave } from './motion.js';
import './boats.js';
const tar = 0x23343e,
  bronze = rust(0x945731),
  rubber = 0x2e3b3f;
export const moorings = [
  [-4.736, -6.905],
  [-1.39, -6.121],
  [1.994, -6.163],
  [4.705, -6.162],
  [7.899, -6.17],
  [10.043, -6.178],
  [-5.5, -4.93],
  [-5.51, -0.956],
  [-5.458, 6.555],
  [-5.49, 4.191],
  [-5.51, 8.177],
  [-2.664, 3.411, 0.39],
  [-2.664, 1.766, 0.39],
];
function bitt(root, x, z, y = H, i) {
  const a = group(root, x, y, z);
  const k = i > 10 ? 0.724 : 1;
  a.scale.setScalar(k);
  const casting = paint(tar, 49),
    lip = paint(0x495654, 49);
  box(a, casting, 0, 0.051, 0, 0.474, 0.094, 0.454, 0.018);
  revolve(
    a,
    casting,
    0,
    0,
    0,
    [
      [0.213, 0.094],
      [0.217, 0.115],
      [0.21, 0.129],
      [0.167, 0.144],
      [0.159, 0.159],
      [0.164, 0.35],
      [0.17, 0.366],
      [0.211, 0.385],
      [0.225, 0.388],
      [0.235, 0.408],
      [0.237, 0.487],
      [0.231, 0.503],
      [0.214, 0.5165],
      [0.188, 0.5165],
      [0.184, 0.512],
      [0.179, 0.512],
      [0.174, 0.5165],
      [0.001, 0.5165],
    ],
    36
  );
  ring(a, lip, 0, 0.489, 0, 0.234, 0.004, pi / 2, 0, 36, 5);
  ring(a, lip, 0, 0.117, 0, 0.214, 0.004, pi / 2, 0, 36, 5);
  cyl(a, casting, 0, 0.508, 0, 0.123, 0.012, 0.123, 30);
  for (let s of sides)
    for (let d of sides) {
      const u = group(a, s * 0.182, 0.097, d * 0.18, i * 0.857);
      cyl(u, iron, 0, 0.006, 0, 0.044, 0.014, 0.044, 12);
      cyl(u, bronze, 0, 0.027, 0, 0.036, 0.032, 0.034, 6);
      cyl(u, lip, 0, 0.044, 0, 0.019, 0.017, 0.019, 10);
    }
  if (rollers[i] != null) return;
  if (i === 11) {
    // Low landing. The cast eye projects clear of the head of the post.
    const foot = group(a, 0, 0, 0, 0.247);
    box(foot, casting, 0.166, 0.263, 0, 0.046, 0.185, 0.142, 0.014);
    for (let d of sides)
      for (let s of sides)
        rod(
          foot,
          bronze,
          [0.182, 0.263 + 0.059 * d, 0.046 * s],
          [0.202, 0.263 + 0.059 * d, 0.046 * s],
          0.015,
          0.015,
          6
        );
    rod(foot, chrome, [0.185, 0.263, 0], [0.299, 0.263, 0], 0.039, 0.026, 14);
    ring(foot, paint(0x574b39, 49), 0.359, 0.263, 0, 0.082, 0.02, 0, 0, 30, 8);
  } else if (i !== 5 && i !== 8) {
    const pts = [];
    for (let j = 0; j <= 49; j++) {
      let t = tau * (j / 15 + 0.23);
      pts.push([0.183 * Math.sin(t), 0.155 + j * 0.00369, 0.183 * Math.cos(t)]);
    }
    const line = rope(i % 2 ? 0xcc7233 : 0xe69c50);
    path(a, line, pts, 0.026, 88, 9);
    // Tuck the standing part into the base of the coil.
    for (const [k, d] of [
      [0, -1],
      [49, 1],
    ]) {
      const t = tau * (k / 15 + 0.23),
        y = pts[k][1];
      const tuck = (a, r, h) => [Math.sin(t + a * d) * r, y + h * d, Math.cos(t + a * d) * r];
      path(
        a,
        line,
        [
          pts[k],
          tuck(0.221, 0.19, 0.001),
          tuck(0.464, 0.202, -0.009),
          tuck(0.583, 0.203, -0.036),
          tuck(0.621, 0.166, -0.057),
        ],
        0.0245,
        16,
        8
      );
    }
  }
}
function ladder(root, x, z, angle) {
  const a = group(root, x, 0, z, angle);
  const bronze = paint(0x9d5731, 54),
    ironwork = paint(0x555856, 54);
  for (let s of sides) {
    path(
      a,
      bronze,
      [
        [s * 0.256, H, -0.201],
        [s * 0.256, H + 0.287, -0.16],
        [s * 0.256, H + 0.356, 0.072],
        [s * 0.256, H + 0.194, 0.2],
        [s * 0.256, H - 0.079, 0.203],
        [s * 0.256, -1.55, 0.203],
      ],
      0.038,
      89,
      12
    );
    for (let h of [0.932, -0.213, -1.273]) {
      rod(a, bronze, [s * 0.256, h, -0.025], [s * 0.256, h, 0.2], 0.041);
      box(a, bronze, s * 0.256, h, 0.008, 0.135, 0.263, 0.077, 0.017);
      for (let dy of [-0.084, 0.084]) {
        rod(a, ironwork, [s * 0.256, h + dy, 0.043], [s * 0.256, h + dy, 0.055], 0.027, 0.027, 14);
        rod(a, iron, [s * 0.256, h + dy, 0.054], [s * 0.256, h + dy, 0.076], 0.018, 0.018, 6);
      }
    }
    cyl(a, ironwork, s * 0.256, H + 0.013, -0.201, 0.086, 0.026, 0.082, 22);
    ring(a, bronze, s * 0.256, H + 0.032, -0.2, 0.039, 0.007, pi / 2);
    for (let i = 0; i < 4; i++) {
      const angle = (pi * (i + 0.5)) / 2;
      cyl(
        a,
        iron,
        s * 0.256 + 0.061 * Math.cos(angle),
        H + 0.031,
        -0.201 + 0.061 * Math.sin(angle),
        0.012,
        0.013,
        0.012,
        6
      );
    }
  }
  for (let j = 0; j < 9; j++) {
    const h = H - 0.186 - j * 0.303;
    rod(a, paint(0xb4703d, 54), [-0.257, h, 0.205], [0.257, h, 0.205], 0.028, 0.028, 12);
    for (let s of sides) {
      ring(a, bronze, s * 0.224, h, 0.205, 0.028, 0.007, 0, pi / 2, 13, 6);
      ring(a, bronze, s * 0.256, h + 0.031, 0.204, 0.038, 0.004, pi / 2, 0, 13, 6);
    }
    for (let i = -7; i <= 7; i++) ring(a, ironwork, i * 0.021, h, 0.205, 0.0277, 0.0023, 0, pi / 2, 11, 4);
  }
}
function anchorRing(root, x, z, angle) {
  const a = group(root, x, 0.801, z, angle);
  box(a, rust(0x83563e), 0, 0, 0.021, 0.267, 0.221, 0.063, 0.008);
  for (let s of sides) ball(a, iron, s * 0.091, 0.019, 0.056, 0.022);
  ring(a, bronze, 0, 0, 0.091, 0.082, 0.023, 0, pi / 2);
  ring(a, rust(0x6b4e38), 0, -0.151, 0.13, 0.154, 0.025, 0.133);
}
function buoy(root, updates, x, z, col, number, k) {
  const a = live(root, x, 0.014, z);
  a.name = 'Buoy ' + number;
  a.scale.setScalar(k);
  revolve(
    a,
    paint(0xfff9df, 50),
    0,
    0,
    0,
    [
      [0.083, -0.256],
      [0.156, -0.215],
      [0.208, -0.162],
      [0.251, -0.084],
      [0.27, -0.018],
      [0.27, 0.081],
      [0.267, 0.116],
    ],
    40
  );
  revolve(
    a,
    paint(col, 50),
    0,
    0,
    0,
    [
      [0.263, 0.105],
      [0.262, 0.152],
      [0.251, 0.187],
      [0.228, 0.225],
      [0.204, 0.251],
      [0.161, 0.281],
      [0.121, 0.301],
      [0.067, 0.314],
      [0.04, 0.315],
      [0.001, 0.318],
    ],
    40
  );
  ring(a, metal(0xb4a278), 0, 0.105, 0, 0.267, 0.011, pi / 2, 0, 40, 8);
  ring(a, metal(0xebddae), 0, 0.094, 0, 0.269, 0.005, pi / 2, 0, 40, 6);
  for (let j = 0; j < 12; j++) {
    const angle = (tau * j) / 12;
    ball(a, iron, 0.278 * Math.sin(angle), 0.106, 0.278 * Math.cos(angle), 0.0053, 0.0053, 0.0053, 7);
  }
  cyl(a, metal(0x7d7665), 0, 0.316, 0, 0.061, 0.011, 0.054, 20);
  cyl(a, paint(iron, 49), 0, 0.326, 0, 0.043, 0.029, 0.036, 16);
  ring(a, paint(iron, 49), 0, 0.384, 0, 0.054, 0.017, 0, number === 7 ? 0.878 : 0, 27, 9);
  const id = art('float-' + number, 256, 167, (g, w, h) => {
    text(g, String(number).padStart(2, '0'), 127, 86, 153, '#4d6764', 197, 800);
    const r = rng(number + 236);
    g.globalCompositeOperation = 'destination-out';
    for (let j = 0; j < 461; j++) g.fillRect(r(0, w), r(21, h), r(1, 11), r(0.7, 4));
    for (let y of [53, 125]) g.fillRect(0, y, w, 1.93);
  });
  for (let angle of [0.237, pi + 0.237, -pi * 0.5 + 0.237, pi * 0.5 + 0.237]) {
    const q = group(a, 0, 0, 0, angle);
    skin(
      q,
      id,
      [-0.005, 0.086].map((y) =>
        Array.from({ length: 12 }, (_, j) => {
          const a = (j / 11 - 0.5) * 0.603;
          return [0.271 * Math.sin(a), y, 0.271 * Math.cos(a)];
        })
      )
    );
  }
  updates.push((t) => {
    let w = crossedWave(x, z),
      wave = swell(x, z, t);
    a.position.set(
      x + 0.044 * Math.sin(t * 0.49 + z),
      wave + 0.014 + 0.155 * w,
      z + 0.045 * Math.sin(t * 0.398 + x)
    );
    a.rotation.set(
      0.116 * Math.sin(t * 1.64 + z) + 0.27 * w,
      0.357 * Math.sin(x + z + t * 0.216),
      0.106 * Math.cos(t * 1.9 + x) + 0.21 * w
    );
  });
  // Swivel, weighted eye and a lightly bowed pennant down to the mooring block.
  cyl(a, bronze, 0, -0.231, 0, 0.105, 0.155, 0.115, 16);
  ring(a, bronze, 0, -0.354, 0, 0.066, 0.014);
  const bottom = seabedHeight(x, z);
  const foot = group(root, x + 0.09, bottom + 0.038, z + 0.038);
  cyl(foot, tide(0x888575), 0, 0, 0, 0.239, 0.261, 0.148, 8);
  ring(foot, bronze, 0, 0.149, 0, 0.083, 0.021);
  const line = live(root);
  path(
    line,
    rope(0x987249),
    [
      [0, 0, 0],
      [0, -1, 0],
      [0, -2, 0],
    ],
    0.012,
    16,
    5
  );
  const end = V(),
    to = V(x + 0.09, bottom + 0.269, z + 0.038);
  updates.push((t) => {
    a.updateWorldMatrix(true, false);
    end.set(0, -0.397, 0).applyMatrix4(a.matrixWorld);
    const mesh = line.children[0],
      p = mesh.geometry.attributes.position;
    mesh.frustumCulled = false;
    for (let j = 0; j <= 16; j++) {
      const u = j / 16,
        k = Math.sin(u * pi);
      const X = mix(end.x, to.x, u) + k * (0.081 + 0.06 * Math.cos(1.54 * t + z));
      const Y = mix(end.y, to.y, u),
        Z = mix(end.z, to.z, u) + k * 0.059 * Math.sin(1.77 * t + z + u);
      for (let i = 0; i <= 5; i++)
        p.setXYZ(j * 6 + i, X + 0.012 * Math.cos((i * tau) / 5), Y, Z + 0.012 * Math.sin((i * tau) / 5));
    }
    p.needsUpdate = true;
  });
  return a;
}
const rollers = { 1: -1.39, 3: 4.686, 6: -4.921, 7: -0.841, 9: 4.354, 10: 8.246 };
// Lead the line tangentially up the bitt, then tuck the end back under
// the last turn or leave a bight in the sea on the other side of the roller.
function belay(root, i, guide, color) {
  const [x, z] = moorings[i],
    yaw = i < 6 ? 0 : pi / 2;
  const radius = 0.186;
  const heading = Math.atan2(guide.x - x, guide.z - z) - yaw;
  const start = heading - Math.acos(radius / Math.hypot(guide.x - x, guide.z - z));
  const end = 1.792 - 4 * tau;
  const p = group(root, x, H, z, yaw),
    line = rope(color);
  const point = (t, y, r = radius) => [Math.sin(t) * r, y, Math.cos(t) * r];
  const pts = Array.from({ length: 89 }, (_, j) => point(mix(start, end, j / 88), 0.17 + j * 0.001952));
  path(p, line, pts, 0.0234, 122, 9);
  const knot = pts.at(-1);
  if ([3, 7, 9, 10].includes(i)) {
    const reach = 0.548 + 0.039 * Math.cos(i * 7.13),
      drop = -1.764 + 0.126 * Math.sin(5.376 * i);
    const arc = [
      knot,
      [0.195, 0.337, 0.014],
      [0.217, 0.301, 0.081],
      [0.24, 0.205, 0.161],
      [0.263, 0.083, 0.241],
      [0.267, 0.04, 0.312],
      [0.276, 0.012, 0.367],
      [0.293, -0.076, 0.418],
      [0.315, -0.411, 0.473],
      [0.32, -1.041, reach],
      [0.308, drop + 0.152, reach + 0.116],
      [0.223, drop, reach + 0.165],
      [0.141, drop + 0.156, reach + 0.078],
      [0.137, -1.03, 0.482],
      [0.127, -0.41, 0.469],
      [0.118, -0.1, 0.409],
      [0.109, 0.012, 0.364],
      [0.112, 0.072, 0.299],
      [0.135, 0.142, 0.247],
      [0.146, 0.201, 0.181],
      [0.163, 0.227, 0.115],
      [0.151, 0.244, 0.076],
    ];
    const tail = path(p, line, arc, 0.0241, 158, 8);
    // Protective whipping around the strand that rubs against the edge.
    const curve = tail.geometry.parameters.path;
    for (let j = 0; j < 6; j++) {
      const t = (0.398 + 0.009 * j) / curve.getLength();
      const wrap = ring(p, rope(0x74492f), ...curve.getPointAt(t).toArray(), 0.025, 0.005, 0, 0, 16, 5);
      wrap.quaternion.setFromUnitVectors(V(0, 0, 1), curve.getTangentAt(t));
    }
  } else {
    path(
      p,
      line,
      [knot, [0.201, 0.337, 0.033], [0.197, 0.304, 0.094], [0.172, 0.275, 0.135], [0.136, 0.261, 0.136]],
      0.0232,
      14,
      7
    );
  }
  const first = V(...pts[0])
    .applyQuaternion(p.quaternion)
    .add(p.position);
  ball(p, line, ...pts[0], 0.0238);
  return first.toArray();
}
// A roller keeps a loaded line above the lip of the concrete. Its centre is
// on the seaward side of the wall so even a low stern can heave freely.
function roller(root, index) {
  const station = rollers[index];
  if (station == null) return null;
  const across = index < 6;
  const x = across ? station : west + 0.046,
    z = across ? north + 0.046 : station;
  const f = group(root, x, H, z, across ? 0 : pi / 2);
  box(f, rust(0x485c60), 0, 0.022, -0.069, 0.272, 0.044, 0.188, 0.006);
  for (const s of sides) {
    box(f, metal(0x51656b), s * 0.114, 0.069, -0.029, 0.035, 0.113, 0.132, 0.013);
    cyl(f, bronze, s * 0.097, 0.081, 0, 0.064, 0.032, 0.064, 12).rotation.z = pi / 2;
    ball(f, brass, s * 0.14, 0.081, 0, 0.011, 0.021, 0.021);
  }
  rod(f, metal(0x869393), [-0.107, 0.081, 0], [0.107, 0.081, 0], 0.04, 0.04, 14);
  return V(x, H + 0.147, z);
}

// Horn cleats have a figure-eight hitch. The loaded part leaves through a
// short roller outside the rubbing strake, including during a large heave.
const chrome = metal(0xb0c3c2);
function lead(p, fore, side, isTransom, color) {
  const line = rope(color);
  const pivot = fore ? [side * 0.536, 0.862, 2.059] : [side * 0.844, 0.702, -2.039];
  const yaw = fore ? -side * 0.493 : side * 0.091;
  const hitch = group(p, ...pivot, yaw);
  cleat(hitch, 0, 0, 0, 0, 0.97);
  const cord = side * 0.035;
  path(
    hitch,
    line,
    [
      [cord, 0.032, 0.055],
      [0, 0.031, 0.087],
      [-cord, 0.03, 0.053],
      [-cord, 0.034, -0.053],
      [0, 0.037, -0.086],
      [cord, 0.042, -0.053],
      [cord, 0.044, 0.061],
      [0, 0.069, 0.098],
      [-cord, 0.089, 0.066],
      [0, 0.108, 0],
      [cord, 0.086, -0.076],
      [0, 0.059, -0.093],
      [-cord, 0.053, -0.057],
      [-cord, 0.06, 0.041],
      [0, 0.064, 0.097],
      [cord, 0.061, 0.052],
    ],
    0.0118,
    54,
    6
  );
  const exit = isTransom
    ? [0.577, 0.819, -2.363]
    : fore
      ? [0.605 * side, 0.956, 2.035]
      : [0.934 * side, 0.797, -2.042];
  const head = group(p, ...exit, isTransom ? pi : (side * pi) / 2);
  const base = isTransom ? 0.094 : fore ? 0.097 : 0.107;
  box(head, iron, 0, -base + 0.008, -0.046, 0.167, 0.021, 0.097, 0.004);
  for (const s of sides) {
    box(head, chrome, s * 0.064, -0.056, -0.032, 0.018, 0.096, 0.092, 0.006);
    ball(head, brass, s * 0.075, -0.046, -0.016, 0.006, 0.013, 0.013, 9);
    cyl(head, brass, s * 0.046, -base + 0.02, -0.072, 0.009, 0.012, 0.009, 6);
  }
  rod(head, metal(0x97a5a3), [-0.063, -0.043, -0.014], [0.063, -0.043, -0.014], 0.021, 0.021, 14);
  const from = fore ? [side * 0.553, 0.915, 2.089] : [side * 0.85, 0.767, -1.989];
  if (isTransom) {
    path(
      p,
      line,
      [from, [0.785, 0.781, -2.021], [0.683, 0.794, -2.054], [0.581, 0.807, -2.239], exit],
      0.021,
      20,
      7
    );
  } else
    path(
      p,
      line,
      [from, [side * (fore ? 0.575 : 0.892), exit[1] - 0.012, exit[2] + 0.015], exit],
      0.021,
      8,
      7
    );
  ball(p, line, ...exit, 0.023, 0.023, 0.023, 10);
  return exit;
}
// Spring shackle with a pivoting lower jaw. The local +Y axis enters the ferrule.
function shackle(root, fore) {
  const body = live(root);
  body.name = fore ? 'Bow shackle' : 'Stern shackle';
  const alloy = metal(0xa4b9b9),
    cu = metal(0xd6a762);
  path(
    body,
    alloy,
    [
      [-0.041, 0.009, 0],
      [-0.034, 0.045, 0],
      [0, 0.069, 0],
      [0.027, 0.058, 0],
      [0.039, 0.033, 0],
    ],
    0.011,
    22,
    9
  );
  rod(body, cu, [0, 0.059, 0], [0, 0.109, 0], 0.021, 0.029, 16);
  for (let h of [0.098, 0.106]) ring(body, alloy, 0, h, 0, 0.028, 0.0035, pi / 2, 0, 16, 6);
  box(body, iron, 0.038, 0.035, 0, 0.022, 0.016, 0.032, 0.004);
  const jaw = live(body, -0.041, 0.009, 0);
  path(
    jaw,
    cu,
    [
      [0, 0, 0],
      [0.004, -0.031, 0],
      [0.018, -0.046, 0],
      [0.041, -0.052, 0],
      [0.066, -0.042, 0],
      [0.078, -0.021, 0],
      [0.079, 0.024, 0],
    ],
    0.01,
    24,
    9
  );
  rod(body, alloy, [-0.041, 0.009, -0.016], [-0.041, 0.009, 0.016], 0.014, 0.014, 12);
  for (const side of sides) ball(body, iron, -0.041, 0.009, side * 0.016, 0.007, 0.007, 0.003, 9);
  const m = new T.Matrix4(),
    x = V(),
    y = V(),
    z = V(),
    stow = V(),
    rail = V(),
    toward = V();
  // When making way the shackle remains suspended just outside the fairlead.
  return (A, B, boat, buoy, step, sag, t) => {
    const open = smooth(0, 0.075, step) * smooth(0.377, 0.225, step);
    const lift = smooth(0, 0.6, step);
    jaw.rotation.z = -1.93 * open;
    const pull = smooth(0.077, 0.846, step);
    const yaw = fore ? 0.878 : 0.247;
    x.set(Math.sin(yaw), 0, Math.cos(yaw));
    if (fore) x.applyQuaternion(buoy.quaternion);
    y.subVectors(A, B);
    y.y -= 4 * sag;
    y.addScaledVector(x, -x.dot(y)).normalize();
    B.addScaledVector(y, fore ? 0.0708 : 0.0776);
    stow.set(
      fore ? 0.139 + 0.006 * Math.sin(t * 3) : 0.009,
      -0.135 + 0.012 * Math.cos(t * 2.37),
      fore ? 0.042 : -0.125 - 0.009 * Math.sin(t * 2.8)
    );
    stow.applyQuaternion(boat.quaternion).add(A);
    B.lerp(stow, pull);
    B.y += 0.166 * Math.sin(pi * pull);
    rail.set(fore ? 0 : -1, 0, fore ? 1 : 0).applyQuaternion(boat.quaternion);
    x.lerp(rail, lift).normalize();
    toward.subVectors(A, B);
    toward.y -= 4 * sag;
    y.lerp(toward.normalize(), smooth(0.077, 0.45, step)).normalize();
    z.crossVectors(x, y).normalize();
    x.crossVectors(y, z);
    body.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z));
    body.position.copy(B);
    B.addScaledVector(y, 0.099);
  };
}
// Match both tangents at the fairlead. In cross-section the rope follows a
// circle of radius (roller radius + rope radius), with a small lateral drift
// from the offset between the cleat, the roller and the wrapped line.
function fairlead(guide, index, B) {
  const across = index < 6;
  const normal = across ? V(0, 0, 1) : V(1, 0, 0),
    axis = across ? V(1, 0, 0) : V(0, 0, -1);
  const radius = 0.064,
    origin = guide.clone();
  origin.y = H + 0.081;
  const incoming = V(),
    outgoing = V(),
    delta = V();
  let arc, startSlope, finishSlope;
  function at(u, p, d) {
    const angle = arc * (1 - u);
    const shift = radius * arc * (startSlope * (u - 0.5) + (finishSlope - startSlope) * (0.5 * u * u - 0.25));
    p.copy(origin)
      .addScaledVector(axis, shift)
      .addScaledVector(normal, radius * Math.sin(angle));
    p.y += radius * Math.cos(angle);
    d.copy(axis)
      .multiplyScalar(mix(startSlope, finishSlope, u))
      .addScaledVector(normal, -Math.cos(angle));
    d.y = Math.sin(angle);
  }
  function align(A, sag) {
    delta.subVectors(A, origin);
    const range = delta.dot(normal);
    const rise = origin.y + 4 * sag - A.y;
    arc = Math.atan2(rise, range) + Math.asin(radius / Math.hypot(range, rise));
    const run = Math.hypot(range - radius * Math.sin(arc), rise + radius * Math.cos(arc));
    startSlope = -delta.dot(axis) / run;
    delta.subVectors(B, origin);
    finishSlope = delta.dot(axis) / Math.max(0.03, -delta.dot(normal));
    at(0, incoming, delta);
    at(1, outgoing, delta);
  }
  return { at, align, incoming, outgoing };
}
// A swept rope whose end points are attached in local space. The length of the
// catenary responds to the vessel. Both lines are hauled in before departure.
function cable(root, updates, boat, fore, side, anchor, dip, index, buoyance = null, unmoor = false) {
  const color = index % 2 ? 0xd37634 : 0xdb9e5e;
  const local = lead(boat, fore, side, !fore && unmoor, color);
  const eye = unmoor ? shackle(root, fore) : null;
  const a = live(root),
    steps = 32,
    sides = 8;
  a.name = 'Hawser ' + index;
  path(
    a,
    rope(color),
    [
      [0, 0, 0],
      [0, 0, 1],
      [0, 0, 2],
    ],
    0.022,
    steps,
    sides
  );
  const guide = unmoor ? null : roller(root, index);
  if (guide) anchor = belay(root, index, guide, color);
  const A = V(),
    B = V(),
    u = V(),
    v = V(),
    dir = V(),
    q = V(),
    w = V(),
    previous = V();
  const bend = guide ? fairlead(guide, index, B) : null;
  updates.push((t) => {
    const step = unmoor ? sailing(t).loose - (fore ? 0.154 : 0) : 0;
    boat.updateWorldMatrix(true, false);
    A.set(...local).applyMatrix4(boat.matrixWorld);
    B.set(...anchor);
    if (buoyance) {
      buoyance.updateWorldMatrix(true, false);
      B.applyMatrix4(buoyance.matrixWorld);
    }
    const sag = mix(dip + 0.056 * Math.cos(t * 1.45 + index), 0.004, smooth(0.077, 0.846, step));
    if (eye) eye(A, B, boat, buoyance, step, sag, t);
    const mesh = a.children[0],
      attr = mesh.geometry.attributes;
    const pos = attr.position,
      n = attr.normal;
    mesh.frustumCulled = false;
    if (bend) bend.align(A, sag);
    let length = 0;
    previous.copy(B);
    for (let j = steps; j >= 0; j--) {
      if (bend && j >= 18 && j <= 25) bend.at((j - 18) / 7, q, dir);
      else {
        const leg = bend && j > 25;
        const from = leg ? bend.outgoing : A,
          to = bend && !leg ? bend.incoming : B;
        const s = bend ? (leg ? (j - 25) / 7 : j / 18) : j / steps;
        const slack = leg ? 0.006 : sag;
        q.lerpVectors(from, to, s);
        q.y -= slack * 4 * s * (1 - s);
        dir.subVectors(to, from);
        dir.y -= slack * 4 * (1 - 2 * s);
      }
      length += q.distanceTo(previous);
      previous.copy(q);
      dir.normalize();
      u.set(-dir.z, 0, dir.x).normalize();
      v.crossVectors(u, dir);
      for (let i = 0; i <= sides; i++) {
        const theta = (tau * i) / sides,
          at = j * (sides + 1) + i;
        w.copy(u).multiplyScalar(Math.cos(theta)).addScaledVector(v, Math.sin(theta));
        n.setXYZ(at, w.x, w.y, w.z);
        attr.uv.setX(at, -length / 2.711);
        w.multiplyScalar(0.023).add(q);
        pos.setXYZ(at, w.x, w.y, w.z);
      }
    }
    pos.needsUpdate = n.needsUpdate = attr.uv.needsUpdate = true;
  });
}
export function moor(root, updates, vessels) {
  moorings.forEach(([x, z, y], i) => bitt(root, x, z, y, i));
  for (const [x, z, ry] of [
    [west, 7.25, pi / 2],
    [west, -2.817, pi / 2],
    [5.497, north, 0],
    [-0.654, north, 0],
  ])
    ladder(root, x, z, ry);
  for (const x of [-3.9, 0.25, 3.19, 6.76, 10.728]) anchorRing(root, x, north, 0);
  for (const z of [-4.424, -0.371, 4.868, 6.647]) anchorRing(root, west, z, pi / 2);
  for (let [x, z, ry] of [
    [west, -3.689, pi / 2],
    [west, 5.748, pi / 2],
    [1.051, north, 0],
    [3.869, north, 0],
  ]) {
    wallFender(root, x, z, ry);
  }
  // Timber fender fixed to the wall at the forward tyre of the blue boat.
  box(root, wood(0x78513a), west + 0.046, 0.424, -1.918, 0.132, 1.223, 0.439, 0.033);
  for (let y of [-0.086, 0.917])
    for (let z of [-2.034, -1.802]) ball(root, bronze, west + 0.111, y, z, 0.012, 0.027, 0.027);
  const b = [];
  [
    [0.21, 1.04, 0xf06a24, 3, 0.89],
    [5.18, 2.84, 0xef5222, 7, 1.036],
    [4.559, 7.661, 0xffbc20, 12, 1.071],
    [-1.321, 10.968, 0xf75a21, 9, 0.98],
    [11.216, 4.509, 0xf4ac28, 6, 0.917],
  ].forEach((row) => b.push(buoy(root, updates, ...row)));
  for (let [i, fore, j, dip] of [
    [1, false, 6, 0.167],
    [1, true, 7, 0.202],
    [2, false, 1, 0.166],
    [2, true, 3, 0.256],
    [3, false, 9, 0.144],
    [3, true, 10, 0.128],
    [0, false, 11, 0.309],
  ]) {
    const [x, z, y] = moorings[j];
    const point =
      j === 11
        ? [x + 0.359 * 0.724 * Math.cos(0.247), y + 0.263 * 0.724, z - 0.359 * 0.724 * Math.sin(0.247)]
        : null;
    cable(root, updates, vessels[i], fore, i % 2 ? -1 : 1, point, dip, j, null, i === 0);
  }
  cable(root, updates, vessels[0], true, 1, [0, 0.384, 0], 0.236, 3, b[1], true);
  return b;
}
