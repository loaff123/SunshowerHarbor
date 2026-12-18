import {
  T,
  V,
  pi,
  tau,
  group,
  live,
  rod,
  path,
  ring,
  ball,
  triangle,
  skin,
  metal,
  paint,
  glow,
  sides,
  mix,
  smooth,
  clamp,
} from './model.js';
import { slipY } from './cedar.js';
import { phase } from './motion.js';
import { H } from './quay.js';
const ivory = 0xffefd5,
  ginger = 0xd57734,
  stripe = 0x9f4525,
  rose = 0xf19782,
  coffee = 0x472e27;
function ear(head, s) {
  const f = live(head, s * 0.091, 0.066, 0.006);
  const a = [-0.064 * s, 0.012, 0.032],
    b = [0.067 * s, -0.041, 0.014],
    c = [0.046 * s, 0.134, -0.023],
    d = [0.021 * s, -0.041, -0.064];
  triangle(f, ginger, a, c, b);
  triangle(f, ginger, a, d, c);
  triangle(f, ginger, c, d, b);
  triangle(f, ivory, a, b, d);
  triangle(f, 0xffb098, [-0.041 * s, 0.019, 0.039], [0.042 * s, 0.096, -0.001], [0.052 * s, -0.018, 0.026]);
  triangle(f, 0xffcfab, [-0.036 * s, 0.02, 0.041], [-0.004 * s, 0.052, 0.027], [0.041 * s, -0.012, 0.03]);
  return f;
}
function face(torso) {
  const head = live(torso, 0, 0.071, 0.253);
  const ears = [],
    eyes = [];
  ball(head, paint(ginger, 22), 0, 0, 0, 0.159, 0.15, 0.145, 52);
  for (let s of sides) {
    ears.push(ear(head, s));
    const g = live(head, s * 0.068, 0.008, 0.124, s * 0.368);
    const iris = live(g);
    ball(iris, 0x4b3328, 0, 0, 0, 0.036, 0.036, 0.013, 26);
    ball(iris, paint(0x97ae54, 47), 0, 0, 0.006, 0.032, 0.03, 0.016, 29);
    ball(iris, 0x1c2525, 0, 0.005, 0.011, 0.019, 0.029, 0.017, 24);
    ball(iris, glow(0xfff7ce), -0.008, 0.016, 0.028, 0.008, 0.009, 0.005, 9);
    ball(iris, glow(0xe5f3d7), 0.009, -0.009, 0.028, 0.003, 0.003, 0.002, 6);
    const lid = live(g);
    path(
      lid,
      coffee,
      [
        [-0.028, 0, 0.015],
        [0, -0.008, 0.019],
        [0.028, 0.005, 0.015],
      ],
      0.0046,
      8
    );
    eyes.push({ iris, lid });
    ball(head, ivory, s * 0.036, -0.051, 0.129, 0.056, 0.045, 0.039, 26);
    for (let j = 0; j < 3; j++) {
      path(
        head,
        0xfff5db,
        [
          [0.049 * s, -0.048 - 0.011 * j, 0.158],
          [0.136 * s, -0.04 - 0.018 * j, 0.169],
          [s * (0.231 - j * 0.011), -0.033 - j * 0.034, 0.189 - j * 0.016],
        ],
        0.00155,
        6,
        4
      );
      ball(head, 0xba896a, s * (0.046 + j * 0.008), -0.061 + j * 0.009, 0.165, 0.0026, 0.0025, 0.0021);
    }
    path(
      head,
      coffee,
      [
        [0, -0.066, 0.165],
        [s * 0.018, -0.076, 0.161],
        [s * 0.037, -0.073, 0.16],
      ],
      0.0027,
      5,
      4
    );
  }
  ball(head, rose, 0, -0.04, 0.163, 0.019, 0.012, 0.013, 21);
  ball(head, 0xffd3ab, -0.004, -0.036, 0.175, 0.007, 0.003, 0.002, 10);
  rod(head, coffee, [0, -0.048, 0.165], [0, -0.068, 0.165], 0.0026);
  return { head, eyes, ears };
}
function tail(torso) {
  // Integrate ten joints, then loft circular sections along the resulting
  // curve. Parallel transport keeps the stripes from twisting at a bend.
  const tip = live(torso);
  const segments = 30,
    radial = 16,
    cap = 5;
  const ring = Array.from({ length: radial }, (_, j) => [
    0.027 * Math.cos((j * tau) / radial),
    0.027 * Math.sin((j * tau) / radial),
    0,
  ]);
  skin(
    tip,
    paint(ginger, 46),
    Array.from({ length: segments + cap + 1 }, (_, i) => ring.map(([x, y]) => [x, y, -i * 0.014])),
    true
  );
  const pivots = Array.from({ length: 10 }, () => new T.Euler(0, 0, 0, 'YXZ'));
  const points = Array.from({ length: 11 }, () => V());
  const centre = new T.CatmullRomCurve3(points, false, 'centripetal');
  const rot = new T.Quaternion(),
    turn = new T.Quaternion();
  const t = V(),
    a = V(),
    b = V(),
    pt = V(),
    at = V(),
    vertex = V();
  function update() {
    points[0].set(0, 0.018, -0.256);
    rot.identity();
    pivots.forEach((e, j) => {
      rot.multiply(turn.setFromEuler(e));
      points[j + 1].set(0, 0, -0.052).applyQuaternion(rot).add(points[j]);
    });
    a.set(1, 0, 0);
    const mesh = tip.children[0],
      { position: pos, normal } = mesh.geometry.attributes;
    mesh.frustumCulled = false;
    for (let i = 0; i <= segments + cap; i++) {
      const u = Math.min(1, i / segments);
      const phi = Math.max(0, (i - segments) / cap) * pi * 0.499;
      const radius = 0.041 - u * 0.011 - 0.003 * u * u;
      centre.getPoint(u, at);
      centre.getTangent(u, t);
      b.crossVectors(t, a).normalize();
      a.crossVectors(b, t).normalize();
      for (let j = 0; j < radial; j++) {
        const alpha = (tau * j) / radial;
        vertex.copy(a).multiplyScalar(Math.cos(alpha) * Math.cos(phi));
        vertex.addScaledVector(b, Math.sin(alpha) * Math.cos(phi)).addScaledVector(t, Math.sin(phi));
        const n = i * radial + j;
        normal.setXYZ(n, vertex.x, vertex.y, vertex.z);
        pt.copy(at).addScaledVector(vertex, radius);
        pos.setXYZ(n, pt.x, pt.y, pt.z);
      }
    }
    pos.needsUpdate = normal.needsUpdate = true;
  }
  return { pivots, update };
}
function limbs(upper, lower, fore) {
  const oval = (mesh, ink, dims) => {
    const section = dims.map(([y, x, z, lead]) =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (tau * i) / 18;
        return [x * Math.sin(a), y, z * Math.cos(a) + lead];
      })
    );
    skin(mesh, ink, section, true);
  };
  // Taper the flexing muscles towards the knee and open into a pale sock.
  oval(
    upper,
    fore ? ivory : paint(ginger, 48),
    fore
      ? [
          [0.063, 0.009, 0.013, 0],
          [0.054, 0.036, 0.046, 0],
          [0.021, 0.054, 0.067, 0],
          [-0.014, 0.058, 0.067, 0.004],
          [-0.071, 0.05, 0.056, 0.007],
          [-0.123, 0.041, 0.039, 0.004],
          [-0.151, 0.036, 0.035, 0],
          [-0.174, 0.019, 0.019, 0],
          [-0.18, 0.003, 0.003, 0],
        ]
      : [
          [0.104, 0.006, 0.008, -0.021],
          [0.086, 0.036, 0.053, -0.02],
          [0.057, 0.055, 0.084, -0.018],
          [0.018, 0.067, 0.104, -0.013],
          [-0.023, 0.073, 0.101, -0.007],
          [-0.061, 0.069, 0.088, 0],
          [-0.104, 0.062, 0.069, 0.006],
          [-0.145, 0.047, 0.048, 0.009],
          [-0.169, 0.032, 0.031, 0.006],
          [-0.176, 0.007, 0.006, 0],
        ]
  );
  oval(lower, fore ? ivory : ginger, [
    [0.033, 0.015, 0.02, 0],
    [0.025, 0.034, 0.035, 0.002],
    [0, 0.04, 0.043, 0],
    [-0.036, 0.037, 0.04, 0],
    [-0.066, 0.032, 0.03, -0.004],
    [-0.094, 0.03, 0.03, 0],
    [-0.111, 0.031, 0.03, 0],
  ]);
  oval(lower, ivory, [
    [-0.072, 0.027, 0.029, 0],
    [-0.088, 0.032, 0.032, -0.002],
    [-0.119, 0.033, 0.035, 0.003],
    [-0.14, 0.03, 0.033, 0.009],
    [-0.151, 0.017, 0.024, 0.011],
    [-0.155, 0.004, 0.004, 0.011],
  ]);
}
function model(root) {
  const g = live(root),
    torso = live(g);
  g.name = 'Harbor tabby';
  ball(torso, paint(ginger, 23), 0, 0, -0.043, 0.144, 0.153, 0.289, 37);
  ball(torso, ivory, 0, -0.051, 0.057, 0.137, 0.127, 0.225, 22);
  ball(torso, ginger, 0, 0.019, 0.136, 0.137, 0.16, 0.133, 22);
  ball(torso, ivory, 0, -0.006, 0.183, 0.118, 0.141, 0.12, 19);
  const legs = [];
  const parts = tail(torso),
    features = face(torso);
  const collar = Array.from({ length: 32 }, (_, i) => {
    const a = (tau * i) / 32;
    return [0.142 * Math.sin(a), 0.058 - 0.093 * Math.cos(a), 0.182 + 0.116 * Math.cos(a)];
  });
  path(torso, 0xb13628, collar, 0.0116, 41, 8, true);
  ring(torso, metal(0xcc8640), 0, -0.036, 0.305, 0.014, 0.0037, 0, pi / 2, 16, 6);
  const hinge = live(torso, 0, -0.043, 0.31);
  const bell = group(hinge, 0, -0.026, 0.002);
  ring(bell, metal(0xcc8640), 0, 0.026, 0, 0.013, 0.004, 0, pi / 2, 13);
  ball(bell, metal(0xffc434), 0, 0, 0, 0.029, 0.031, 0.027, 20);
  ring(bell, metal(0xffdc66), 0, 0, 0, 0.029, 0.0028, pi / 2);
  ball(bell, 0x5c3e33, 0, -0.012, 0.023, 0.005, 0.005, 0.005, 8);
  rod(bell, 0x51382b, [0, -0.011, 0.026], [0, -0.029, 0.011], 0.0018);
  ball(bell, glow(0xffffb4), -0.009, 0.014, 0.021, 0.005, 0.004, 0.005, 7);
  for (let fore of [false, true])
    for (let s of sides) {
      const shoulder = live(g);
      const lower = live(shoulder, 0, -0.137, 0);
      const foot = live(g);
      limbs(shoulder, lower, fore);
      ball(foot, ivory, 0, 0.028, 0.018, 0.045, 0.036, 0.061, 14);
      for (let j = -1; j <= 1; j++) ball(foot, ivory, j * 0.021, 0.019, 0.059, 0.02, 0.018, 0.027, 9);
      legs.push({ fore, s, shoulder, lower, foot });
    }
  return { g, torso, legs, parts, hinge, ...features };
}
function walkways() {
  const out = [
    [-8.532, 10.662],
    [-8.539, 11.193],
    [-8.746, 11.581],
    [-9.549, 11.646],
    [-10.872, 11.591],
    [-11.454, 11.383],
    [-11.513, 10.679],
    [-11.474, 9.068],
    [-11.402, 8.253],
    [-10.324, 8.212],
  ];
  return [
    [...out, [-9.485, 8.272], [-8.605, 8.141], [-8.357, 7.317], [-8.466, 6.076], [-8.902, 5.534]],
    [
      ...out,
      [-9.716, 8.277],
      [-8.674, 8.239],
      [-8.35, 7.666],
      [-8.374, 6.438],
      [-8.704, 5.988],
      [-9.308, 6.375],
    ],
    [...out, [-9.611, 8.259], [-8.841, 8.261], [-8.075, 8.063], [-7.551, 7.904]],
  ].map(
    (points) =>
      new T.CatmullRomCurve3(
        points.map(([x, z]) => V(x, 0, z)),
        false,
        'centripetal'
      )
  );
}
const incline = Math.atan(1.29 / 6.82);
function floorAt(x, z, paw = false) {
  const direction = Math.cos(incline);
  const dist = (x + 11.94) / direction - 0.22;
  const rail = Math.abs(Math.abs(z - 10.25) - 0.83);
  let y;
  if (!paw) {
    // Track the mean height below the chest rather than chasing every sleeper.
    y = 0.034 + 0.051 * smooth(0.246, 0.0, rail);
  } else {
    const tie = Math.abs(dist - 0.405 * clamp(Math.round(dist / 0.405), 0, 16));
    const wood = 0.056 * smooth(0.139, 0.091, tie) * smooth(1.655, 1.6, Math.abs(z - 10.25));
    y = Math.max(wood, 0.1 * smooth(0.114, 0.061, rail));
  }
  return mix(slipY(x) + y / direction, H, smooth(8.564, 8.484, z));
}
// A foot falls in front of its shoulder, stays planted during the stance
// half of a stride, then arcs ahead with continuous velocity at either end.
function gait(phase) {
  let p = (phase % tau) / pi;
  if (p < 1) return [1 - 2 * p, 0];
  p -= 1;
  return [-Math.cos(pi * p) - Math.sin(tau * p) / pi, Math.sin(pi * p) ** 2];
}
export function harborCat(root, updates) {
  const { g, torso, legs, head, eyes, ears, parts, hinge } = model(root),
    routes = walkways();
  let interest = 0,
    previous = -1;
  function track(t) {
    const route = routes[Math.floor(Math.max(0, t) / 96) % routes.length],
      a = phase(t);
    const out = smooth(18.338, 26.264, a),
      home = smooth(27.359, 33.523, a),
      u = clamp(out - home);
    const at = route.getPointAt(u);
    at.y = floorAt(at.x, at.z);
    return { route, a, out, home, u, at };
  }
  updates.push((t, camera, ctx) => {
    const { route, a, out, home, u, at } = track(t);
    const waking = smooth(18.026, 18.945, a),
      rest = smooth(34.721, 33.916, a);
    const up = waking * rest;
    // Align the spine with a chord spanning the fore and hind paws. A
    // tangent at a single point snaps too quickly around the rail's corner.
    const reach = 0.453 / route.getLength();
    const dir = route.getPointAt(clamp(u + reach)).sub(route.getPointAt(clamp(u - reach)));
    const swivel = smooth(26.227, 27.489, a) - smooth(33.391, 34.238, a);
    const yaw = Math.atan2(dir.x, dir.z) + swivel * pi + 0.156 * (1 - up);
    const slope = incline * smooth(8.394, 8.718, at.z);
    const floor = at.y;
    g.position.set(at.x, floor, at.z);
    g.rotation.order = 'ZXY';
    g.rotation.set(0, yaw, -slope);
    const run =
      smooth(18.34, 18.994, a) * smooth(26.184, 25.413, a) +
      smooth(27.362, 27.989, a) * smooth(33.521, 32.932, a);
    // Low head and tucked tail while squeezing through the gunwale gap.
    // Lead the crouch by a head length on the way back, before the ears
    // reach the lower edge of the upturned boat.
    const noseZ = at.z + 0.303 * Math.min(0, Math.cos(yaw));
    const squeeze =
      smooth(11.58, 11.119, noseZ) * smooth(9.006, 9.62, at.z) * smooth(1.76, 1.06, Math.abs(at.x + 8.51));
    const tailLow = Math.max(
      squeeze,
      smooth(11.723, 11.419, at.z) * smooth(9.006, 9.62, at.z) * smooth(2.39, 1.862, Math.abs(at.x + 8.32))
    );
    const step = ((out + home) * route.getLength() * tau) / 0.613;
    const pivot = Math.abs(Math.sin(swivel * pi));
    const bounce = 0.014 * Math.cos(2 * step) * run;
    const height = mix(0.165, 0.306 - 0.105 * squeeze, up) + 0.003 * Math.sin(t * 2.46) + bounce;
    hinge.rotation.z = 0.089 * Math.sin(t * 1.39) + 0.329 * run * Math.sin(step - 0.314);
    hinge.rotation.x = -0.143 + 0.187 * run * Math.cos(step * 2);
    torso.position.y = height;
    torso.rotation.z = 0.042 * run * Math.sin(step);
    torso.rotation.x = 0.039 * run * Math.sin(2 * step);
    const target = camera.position.clone().sub(g.position);
    const distance = target.length();
    const near = smooth(3.728, 1.289, distance);
    if (!ctx?.film) {
      const decay = ctx?.resume || previous > t ? 1 : 1 - Math.exp(-4.6 * clamp(t - previous));
      interest = mix(interest, near, decay);
      previous = t;
    }
    const notice = ctx?.film ? near : interest;
    const alert = Math.max(notice, smooth(15.134, 16.122, a) * smooth(17.983, 16.938, a), up);
    const look = Math.atan2(target.x, target.z) - yaw;
    head.position.y = 0.057 + 0.068 * alert - 0.073 * squeeze * up;
    // Look sideways when curious but let the eyes return to the path as
    // the viewer passes behind the cat. This is continuous across ±pi.
    const glance = 0.971 * Math.sin(look) * (1 - 0.465 * run);
    head.rotation.y = glance * notice + 0.126 * Math.sin(t * 1.143) * (1 - notice);
    head.rotation.x =
      0.198 * (1 - alert) -
      0.166 * alert -
      0.159 * notice * smooth(0.325, 1.325, target.y) +
      0.046 * Math.sin(step) * run +
      0.267 * up * squeeze;
    head.rotation.z = 0.058 * Math.sin(t * 0.917) + notice * 0.112 * Math.sin(t * 1.634);
    const blink = Math.pow(Math.max(0, Math.sin(t * 2.11 + 0.5)), 132);
    for (let { iris, lid } of eyes) {
      iris.visible = alert > 0.23;
      iris.scale.y = Math.max(0.011, alert * (1 - blink));
      lid.visible = alert < 0.25 || blink > 0.92;
    }
    ears.forEach((ear, i) => {
      const twitch = Math.pow(Math.max(0, Math.sin(3.231 * t + i * 3)), 13);
      ear.rotation.z = (i === 0 ? 1 : -1) * (0.037 + 0.25 * twitch);
      ear.rotation.x = -0.587 * up * squeeze;
    });
    parts.pivots.forEach((bone, j) => {
      bone.y = mix(
        -0.332 + 0.04 * Math.cos(j * 0.74 + t * 2.28),
        0.069 * Math.sin(t * 3.11 - j * 0.427),
        up * (1 - 0.509 * tailLow)
      );
      bone.x = mix(
        j === 0 ? -0.344 : j === 1 ? 0.32 : 0.018 * Math.cos(t * 2 + j),
        j === 0 ? 0.867 : 0.105 + 0.043 * Math.cos(j * 0.48 + t * 1.215) + (j > 6 ? 0.113 : 0),
        up * (1 - 0.972 * tailLow)
      );
    });
    parts.update();
    for (const { fore, s, shoulder, lower, foot } of legs) {
      const ph = step + (fore ? 0 : 1.66) + (s > 0 ? pi : 0);
      const [swing, lift] = gait(ph);
      const anchorZ = fore ? 0.142 : -0.211;
      const x = s * (fore ? 0.081 : 0.077);
      const stride = 0.153 * swing * run + (1 - up) * (fore ? 0.151 : 0.064);
      const z = anchorZ + stride;
      const dx = Math.cos(yaw) * x + Math.sin(yaw) * (z + 0.023);
      const dz = Math.cos(yaw) * (z + 0.023) - Math.sin(yaw) * x;
      const wx = at.x + Math.cos(slope) * dx,
        wz = at.z + dz;
      const base = (floorAt(wx, wz, true) - floor + Math.sin(slope) * dx) / Math.cos(slope);
      const clearance = run * (0.071 + 0.034 * smooth(8.42, 8.55, wz)) * lift;
      const shuffle = 0.051 * pivot * Math.max(0, s * (fore ? 1 : -1) * Math.cos(5 * pi * swivel));
      foot.position.set(x, base + 0.008 + clearance + shuffle, z);
      foot.rotation.x = 0.124 * run * lift;
      shoulder.position.set(x, height - 0.026, anchorZ);
      // Two-link inverse kinematics. Front and hind joints bend opposite ways.
      const drop = Math.max(0.028, shoulder.position.y - foot.position.y - 0.026);
      const d = Math.max(0.036, Math.hypot(drop, stride)),
        reach = Math.min(0.999, d / 0.294);
      const angle = Math.acos(reach) * (fore ? 1 : -1);
      shoulder.rotation.x = -Math.atan2(stride, drop) + angle;
      lower.rotation.x = -2 * angle;
      lower.position.y = -0.147;
      const stretch = Math.max(1, d / 0.294);
      shoulder.scale.set(1, stretch, stretch);
    }
  });
  return (t) => {
    const { at, u, route } = track(t);
    const { x, z } = at;
    // A camera guide runs alongside the path without following the rise of
    // each sleeper. Its two corners are timed by distance along each route.
    const y = mix(slipY(x) + 0.036, H, smooth(9.43, 8.208, z));
    return { x, y, z, along: u * route.getLength(), short: route === routes[2] };
  };
}
