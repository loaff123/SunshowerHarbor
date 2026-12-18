import {
  T,
  V,
  tau,
  group,
  live,
  rod,
  path,
  ball,
  quad,
  skin,
  glow,
  white,
  sides,
  mix,
  smooth,
} from './model.js';
import { swell } from './sea.js';
import { phase, crossedWave } from './motion.js';
import { U } from './light.js';
U.bath = { value: new T.Vector4() };
const pearl = 0xfffbed,
  gray = 0x859ba5,
  tip = 0x293d4a,
  lemon = 0xf8b432;

import { wing, tail } from './remiges.js';
// Each section joins a point on the nape/back to its opposite on the
// throat/breast. A smoothly weighted head turn keeps the neck seamless.
function plumage(body) {
  const profiles = [
    [-0.132, -0.016, -0.132, -0.015, 0.0004],
    [-0.128, -0.079, -0.123, 0.066, 0.051],
    [-0.099, -0.157, -0.098, 0.138, 0.091],
    [-0.06, -0.216, -0.061, 0.203, 0.116],
    [-0.013, -0.261, -0.014, 0.246, 0.13],
    [0.036, -0.271, 0.036, 0.263, 0.137],
    [0.087, -0.222, 0.084, 0.263, 0.131],
    [0.124, -0.133, 0.113, 0.264, 0.116],
    [0.144, -0.027, 0.137, 0.274, 0.103],
    [0.146, 0.037, 0.151, 0.294, 0.094],
    [0.164, 0.072, 0.168, 0.305, 0.094],
    [0.188, 0.083, 0.192, 0.306, 0.103],
    [0.218, 0.09, 0.222, 0.297, 0.101],
    [0.249, 0.104, 0.25, 0.277, 0.091],
    [0.271, 0.122, 0.273, 0.254, 0.07],
    [0.288, 0.15, 0.288, 0.227, 0.042],
    [0.296, 0.188, 0.296, 0.189, 0.0004],
  ];
  // Interpolate both contours before joining them. The two curves have
  // different lengths where the neck bends forward into a horizontal glide.
  const section = 36;
  // The neck stretches as it comes forward. Give its underside a separate
  // contour so lowering the head doesn't pinch the skin at the throat.
  const glide = [
    ...profiles.slice(0, 3),
    [-0.06, -0.216, -0.077, 0.178, 0.116],
    [-0.013, -0.261, -0.049, 0.217, 0.13],
    [0.036, -0.271, -0.014, 0.248, 0.137],
    [0.087, -0.222, 0.017, 0.279, 0.127],
    [0.124, -0.133, 0.039, 0.318, 0.116],
    [0.139, -0.032, 0.054, 0.347, 0.101],
    [0.136, 0.045, 0.072, 0.367, 0.096],
    [0.13, 0.116, 0.096, 0.389, 0.097],
    [0.132, 0.167, 0.128, 0.397, 0.103],
    ...profiles.slice(12).map(([y, z, a, b, w]) => [y - 0.062, z + 0.089, a - 0.062, b + 0.089, w]),
  ];
  const breast = live(body);
  const slices = 2 * (profiles.length - 1);
  function surface(data) {
    const contour = (idx) =>
      new T.CatmullRomCurve3(
        data.map((q) => V(q[idx], q[idx + 1], q[4])),
        false,
        'centripetal'
      );
    const back = contour(0),
      chest = contour(2);
    return Array.from({ length: slices + 1 }, (_, i) => {
      const b = back.getPoint(i / slices),
        f = chest.getPoint(i / slices);
      return Array.from({ length: section }, (_, j) => {
        const angle = (j * tau) / section,
          u = (Math.cos(angle) + 1) * 0.5;
        return [mix(b.z, f.z, u) * Math.sin(angle), mix(b.x, f.x, u), mix(b.y, f.y, u)];
      });
    });
  }
  const wingsOut = new Float32Array(surface(glide).flat(2));
  skin(breast, pearl, surface(profiles), true);
  const head = live(body, 0, 0.202, 0.19);
  const eyes = live(head, 0, 0.013, 0);
  for (let s of sides) {
    const ey = group(eyes, s * 0.081, 0, 0.059, s * 0.872);
    ball(ey, 0xca8a2d, 0, 0, -0.001, 0.022, 0.023, 0.009, 16);
    ball(ey, 0x13283b, 0, 0, 0.002, 0.018, 0.019, 0.009, 16);
    ball(ey, glow(0xfffdee), -0.005, 0.007, 0.01, 0.0052, 0.0052, 0.0016, 9);
    ball(ey, 0x77becd, 0.007, -0.01, 0.008, 0.004, 0.002, 0.001, 7);
    // Wine-red canthus and a little grey around the eye.
    ball(ey, 0xb25938, s * 0.019, 0.003, -0.005, 0.009, 0.006, 0.005, 9);
  }
  const bill = group(head, 0, -0.017, 0.108);
  function beak(c, profile) {
    skin(
      bill,
      c,
      profile.map(([z, y, wx, h]) =>
        Array.from({ length: 18 }, (_, j) => {
          const a = (j * tau) / 18;
          return [wx * Math.sin(a), y + h * Math.cos(a), z];
        })
      ),
      true
    );
  }
  beak(lemon, [
    [-0.016, 0.006, 0.037, 0.029],
    [0.017, 0.006, 0.033, 0.026],
    [0.05, 0.003, 0.026, 0.019],
    [0.069, 0.001, 0.024, 0.018],
  ]);
  beak(0x653932, [
    [0.068, 0.001, 0.024, 0.018],
    [0.08, 0.0, 0.023, 0.018],
  ]);
  beak(0xf4862c, [
    [0.08, 0.0, 0.023, 0.018],
    [0.094, -0.002, 0.021, 0.018],
    [0.106, -0.008, 0.014, 0.014],
    [0.112, -0.016, 0.002, 0.002],
  ]);
  beak(0xf69526, [
    [-0.009, -0.011, 0.028, 0.02],
    [0.046, -0.016, 0.022, 0.014],
    [0.085, -0.016, 0.014, 0.01],
    [0.103, -0.015, 0.003, 0.003],
  ]);
  for (let s of sides) {
    path(
      bill,
      0xa14c28,
      [
        [0.034 * s, -0.008, -0.008],
        [0.029 * s, -0.01, 0.017],
        [0.022 * s, -0.012, 0.046],
        [0.018 * s, -0.013, 0.078],
        [0.011 * s, -0.016, 0.101],
      ],
      0.0019,
      9,
      5
    );
    ball(bill, 0xa8612b, 0.029 * s, 0.012, 0.021, 0.002, 0.003, 0.008, 9).rotation.y = -s * 0.182;
  }
  let geo, rest, weights;
  const v = V(),
    pivot = head.position.clone();
  return function turn(t, angle, nod, flight) {
    if (!geo) {
      geo = breast.children[0].geometry;
      rest = geo.attributes.position.clone();
      geo.attributes.position.setUsage(T.DynamicDrawUsage);
      geo.attributes.normal.setUsage(T.DynamicDrawUsage);
      geo.boundingSphere.radius += 0.152;
      weights = new Float32Array(rest.count);
      // Feathers on the mantle flow continuously into the wing roots.
      for (let i = 0; i < rest.count; i++) {
        const f = rest.getZ(i),
          h = rest.getY(i),
          x = Math.abs(rest.getX(i));
        const y = Math.floor(i / section) * 0.5;
        weights[i] = smooth(2.5, 10.44, y);
        const arc = h - 0.021 - 0.051 * f - 0.075 * Math.max(0, f + 0.05);
        if (arc > 0 && f < 0.064 - 0.16 * x + 0.013 * Math.cos(93 * x)) {
          const mid = h > 0.068 || f < -0.144;
          geo.attributes.pigment.setXYZ(
            i,
            (mid ? 133 : 165) / 255,
            (mid ? 156 : 179) / 255,
            (mid ? 168 : 186) / 255
          );
        }
      }
      geo.attributes.pigment.needsUpdate = true;
    }
    head.rotation.order = 'YXZ';
    head.rotation.set(nod, angle, -0.138 * angle);
    head.position.set(0, 0.202 - flight * 0.062 + 0.0029 * Math.sin(2.73 * t), 0.19 + flight * 0.089);
    const blink = (t + body.parent.scale.x * 5.68) % 5.217;
    eyes.scale.y = 1 - 0.939 * smooth(1.443, 1.512, blink) * smooth(1.589, 1.512, blink);
    const pos = geo.attributes.position,
      from = rest.array;
    pivot.set(0, 0.202 - flight * 0.062, 0.19 + flight * 0.089);
    for (let i = 5 * section; i < pos.count; i++) {
      const u = weights[i],
        j = i * 3;
      const x = mix(from[j], wingsOut[j], flight),
        y = mix(from[j + 1], wingsOut[j + 1], flight),
        z = mix(from[j + 2], wingsOut[j + 2], flight);
      v.set(x, y, z).sub(pivot).applyQuaternion(head.quaternion).add(head.position);
      pos.setXYZ(i, mix(x, v.x, u), mix(y, v.y, u), mix(z, v.z, u));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
function gull(root, k) {
  const base = live(root);
  base.name = 'Black-tailed gull';
  base.scale.setScalar(k);
  const body = live(base);
  // Breast and tapered tail. Local +Z is the bill.
  const turn = plumage(body);

  tail(body);
  const legs = live(body, 0, -0.067, 0);
  const feet = live(legs, 0, -0.164, 0.019);
  for (let s of sides) {
    const x = 0.054 * s;
    ball(legs, pearl, x, -0.036, -0.012, 0.025, 0.047, 0.029);
    rod(legs, 0xec922d, [x, -0.034, 0], [x, -0.094, -0.017], 0.012, 0.009);
    ball(legs, 0xf8af34, x, -0.094, -0.017, 0.012);
    rod(legs, lemon, [x, -0.094, -0.017], [x, -0.164, 0.019], 0.009, 0.007);
    const foot = group(feet, x, 0, 0, s * 0.14);
    ball(foot, 0xf4972c, 0, -0.004, 0.006, 0.014, 0.008, 0.019, 10);
    for (let j = -1; j <= 1; j++) {
      const q = Math.abs(j);
      rod(foot, lemon, [0, -0.003, 0], [0.038 * j, -0.008, 0.077 - 0.013 * q], 0.006, 0.003);
      rod(
        foot,
        0x995934,
        [0.038 * j, -0.008, 0.077 - 0.013 * q],
        [0.041 * j, -0.01, 0.081 - 0.013 * q],
        0.003,
        0.0007
      );
      if (j) {
        quad(
          foot,
          0xee8d30,
          [0, -0.006, 0],
          [0.037 * j, -0.008, 0.063],
          [0.018 * j, -0.005, 0.057],
          [0, -0.008, 0.073]
        );
      }
    }
  }
  const wings = [];
  for (let s of sides) {
    const rest = live(body, s * 0.08, 0.039, 0.036);
    const folded = group(rest, 0, 0, 0, s * -0.082);
    ball(folded, gray, 0, 0.004, -0.067, 0.07, 0.102, 0.199, 26).rotation.x = 0.111;
    for (let j = 0; j < 4; j++) {
      const m = ball(
        folded,
        j < 2 ? 0xa1b4bf : 0x728896,
        0.039 * s,
        j * 0.019 - 0.049,
        -0.127 - j * 0.017,
        0.021,
        0.032,
        0.147,
        14
      );
      m.rotation.x = 0.173;
    }
    ball(folded, tip, 0.017 * s, 0.039, -0.292, 0.038, 0.032, 0.138, 12).rotation.x = 0.151;
    ball(folded, white, 0.043 * s, 0.05, -0.356, 0.015, 0.011, 0.039, 10);
    const arm = live(body, s * 0.078, 0.064, 0.016);
    wings.push({ s, rest, arm, flex: wing(arm, s) });
  }
  function pose(t, extended, beat, run, bank, look, land) {
    body.position.y = 0.244;
    body.rotation.z = bank;
    body.rotation.x = run;
    turn(t, look, 0.083 * Math.sin(t * 2.33) + extended * 0.052 - run * 0.411, extended);
    for (const { s, rest, arm, flex } of wings) {
      rest.visible = extended < 0.63;
      const fold = 1 - 0.85 * smooth(0.163, 0.649, extended);
      rest.scale.set(fold, fold, 0.67 + 0.33 * fold);
      arm.visible = extended > 0.003;
      arm.rotation.order = 'YXZ';
      arm.rotation.y = s * (1.522 * (1 - extended) + 0.037);
      arm.rotation.z = s * (0.159 + (beat * 0.718 + 0.117 * Math.sin(t * 2.513)) * extended);
      if (arm.visible)
        flex(
          s *
            (-0.171 +
              0.278 * beat -
              0.157 * Math.cos(t * 3.06) +
              0.144 * Math.cos(14.17 * t) * Math.abs(beat)),
          s * -0.233 * (1 - extended),
          -0.016 * Math.cos(13.81 * t) * Math.abs(beat)
        );
      arm.scale.setScalar(0.29 + 0.71 * extended);
    }
    const tuck = smooth(0.378, 1, extended);
    legs.rotation.x = tuck * (1.443 + 0.077 * beat);
    feet.rotation.x = 1.427 * tuck;
    legs.visible = land > 0.17 || extended > 0.17;
  }
  return { base, pose };
}
function flightCurve(start, steps) {
  const c = new T.CatmullRomCurve3(
    [start, ...steps.map((pt) => V(...pt)), start.clone()],
    false,
    'centripetal'
  );
  c.arcLengthDivisions = 400;
  return c;
}
export function gulls(root, updates, vessels) {
  const perches = [];
  const birds = [
    {
      start: [-5.49, 1.8564, 4.191],
      k: 1.094,
      a: 0.956,
      go: 10.1,
      period: 22,
      bend: [
        [-4.31, 2.386, 4.67],
        [-1.19, 4.231, 5.722],
        [4.74, 3.685, 6.539],
        [8.023, 2.576, 8.306],
        [5.46, 0.873, 10.446],
        [0.16, 1.871, 10.916],
        [-3.268, 3.301, 8.403],
        [-5.775, 2.779, 5.492],
      ],
    },
    {
      start: [0.996, 2.526, -3.323],
      k: 0.891,
      a: -0.193,
      go: 33.38,
      period: 22.65,
      bend: [
        [1.273, 3.123, -1.966],
        [3.474, 3.194, 0.175],
        [5.748, 1.384, 3.383],
        [6.46, 2.71, 6.564],
        [3.278, 5.733, 7.943],
        [-1.367, 5.046, 3.259],
        [-2.163, 4.317, -0.306],
        [0.227, 3.504, -1.988],
      ],
    },
    {
      start: [8.731, 6.0785, 2.622],
      k: 0.855,
      a: -0.428,
      go: 64.13,
      period: 19.967,
      bend: [
        [8.761, 6.991, 4.112],
        [6.667, 6.025, 7.259],
        [1.09, 4.156, 7.181],
        [-0.494, 3.931, 9.92],
        [5.047, 4.054, 10.765],
        [10.665, 5.632, 8.082],
        [9.261, 6.962, 4.279],
      ],
    },
    {
      start: [6.745, -0.126, 3.22],
      k: 0.82,
      a: -0.763,
      go: 41.912,
      period: 36.31,
      afloat: true,
      bend: [
        [5.77, 0.691, 3.918],
        [4.95, 2.799, 5.27],
        [3.166, 3.785, 7.17],
        [7.051, 4.932, 10.624],
        [10.948, 4.556, 6.339],
        [8.041, 3.624, 4.312],
        [3.222, 3.721, 3.177],
        [-1.633, 3.545, 1.891],
        [2.883, 1.818, -0.381],
        [6.638, 1.376, 0.173],
      ],
    },
  ];
  for (let [i, data] of birds.entries()) {
    const { start, k, a, go, period, bend, afloat } = data;
    const { base, pose } = gull(root, k);
    perches.push(base);
    const point = V(...start),
      curve = flightCurve(point, bend);
    // When startled after departure, climb over the approaching mast
    // rather than skimming the water at the harbour mouth.
    const clearance =
      i === 0
        ? [0, 0.942, 1.651, 3.12, 4.621, 3.789, 0.66, 0]
        : i === 2
          ? [0, 0.145, 1.47, 1.455, 1.382, 0.428, 0]
          : null;
    const high = clearance
      ? flightCurve(
          point,
          bend.map(([x, y, z], j) => [x, y + clearance[j], z])
        )
      : curve;
    let triggered = -Infinity,
      armed = true;
    const perch = V();
    updates.push((t, cam, ctx) => {
      perch.copy(point);
      if (i === 1) {
        const p = vessels[2];
        p.updateWorldMatrix(true, false);
        perch.set(-0.683, 2.304, -0.907).applyMatrix4(p.matrixWorld);
      }
      if (afloat) {
        perch.x += 0.087 * Math.sin(1.211 * t) + 0.057 * Math.sin(0.427 * t);
        perch.z += 0.11 * Math.cos(1.193 * t) + 0.035 * Math.cos(2.07 * t);
        perch.y += swell(perch.x, perch.z, t) + 0.076 * crossedWave(perch.x, perch.z);
      }
      const dist = cam.position.distanceTo(perch);
      let age = phase(t - go);
      if (ctx?.resume || (!ctx?.film && triggered > t)) {
        triggered = -Infinity;
        armed = true;
      }
      if (!ctx?.film) {
        // A camera-triggered trip can overlap a timetabled one. Suppress the
        // latter entirely, so a landing can never jump into mid-flight.
        if (dist > 3.493) armed = true;
        const scheduled = t - age;
        if (scheduled >= triggered && scheduled < triggered + period + 2.7) age = Infinity;
        if (armed && dist < 2.444 && age > period + 1.221 && t - triggered > period + 2.6) {
          triggered = t;
          armed = false;
        }
        if (t - triggered >= 0 && t - triggered < period) age = t - triggered;
      }
      if (afloat) {
        // A widening ring follows the feet on departure and touchdown. Its
        // centre stays in the water, even after the gull is in the air.
        const d = Number.isFinite(age) ? age : t - triggered;
        const since = Math.min(3, d < period - 0.362 ? d : d - period + 0.362);
        const contact = d < period - 0.362 ? 1 - smooth(0.143, 0.596, d) : smooth(0.0, 0.316, since);
        const ph = t - since * (1 - smooth(1.5, 2.74, since));
        U.bath.value.set(
          point.x + 0.087 * Math.sin(1.211 * ph) + 0.057 * Math.sin(0.427 * ph),
          point.z + 0.11 * Math.cos(1.193 * ph) + 0.035 * Math.cos(2.07 * ph),
          contact,
          since
        );
      }
      const restingYaw = a + (i === 1 || i === 2 ? 0.071 : 0.187) * Math.sin(t * 0.933 + i);
      base.userData.resting = age >= period;
      if (age < period) {
        const d = age / period;
        const ease = 0.023;
        let u = d;
        if (d < ease) u = (d * d) / (2 * ease);
        else if (d > 1 - ease) u = 1 - ease - ((1 - d) * (1 - d)) / (2 * ease);
        else u = d - ease / 2;
        u /= 1 - ease;
        const departure = phase(t - age);
        const path = departure > 39.42 && departure < 82 ? high : curve;
        const dir = path.getTangentAt(u),
          p = path.getPointAt(u);
        const f = smooth(0.0, 0.29, age) * smooth(0.0, 0.352, period - age);
        const climb = smooth(0.0, 0.831, age) * smooth(0.0, 1.041, period - age);
        const flaps = 1 - 0.918 * climb * (0.51 + 0.49 * Math.cos(t * 1.31 + i));
        base.position.copy(p).addScaledVector(perch.sub(point), 1 - climb);
        // A short jump precedes the first hard downstroke. Conversely, brake
        // into the wind, put the webs down, then settle onto the perch.
        const spring = smooth(0, 0.246, age) * smooth(1.29, 0.325, age);
        const brake = smooth(0, 0.277, period - age) * smooth(1.68, 0.406, period - age);
        base.position.y +=
          climb * 0.051 * Math.sin(13.41 * t) +
          spring * (afloat ? 0.469 : 0.157) +
          brake * (afloat ? 0.173 : 0.128);
        const theta = Math.atan2(dir.x, dir.z);
        const pivot =
          smooth(0, 0.753, age) *
          smooth(i === 1 || i === 2 ? 0.518 : 0.183, i === 1 || i === 2 ? 1.977 : 1.553, period - age);
        base.rotation.y =
          restingYaw + Math.atan2(Math.sin(theta - restingYaw), Math.cos(theta - restingYaw)) * pivot;
        const ahead = path.getTangentAt(Math.min(1, u + 0.031));
        pose(
          t,
          f,
          flaps * Math.sin(14.17 * t + i),
          -dir.y * 0.59 * f,
          (dir.z * ahead.x - dir.x * ahead.z) * -0.793 * f,
          0.546 * Math.sin(t * 1.309 + i) * (1 - f),
          1 - f
        );
      } else {
        base.position.copy(perch);
        base.rotation.y = restingYaw;
        pose(
          t,
          0,
          0,
          0,
          afloat ? 0.069 * Math.sin(t * 1.887) : 0,
          0.546 * Math.sin(t * 1.309 + i),
          afloat ? 0 : 1
        );
      }
    });
  }
  // A fifth gull glides just above the harbour mouth.
  const { base, pose } = gull(root, 1.03);
  updates.push((t) => {
    // Seven continuous circuits per shipping cycle. Let the last two
    // slow down a touch, so she always clears the departing mast and the
    // bird climbing off the water. Bank into the clear part of the windshield.
    const story = phase(t);
    const a = 0.465 * story + 0.14 - (0.465 * 96 - 7 * tau) * smooth(60.2, 93.2, story);
    const lane = (u) => -0.501 * smooth(41.5, 44.2, u) * smooth(48.67, 46.32, u);
    const dz = (lane(story + 0.002) - lane(story - 0.002)) / 0.004;
    const height = (u, angle) => {
      const updraft = smooth(45, 51, u) * smooth(82, 75, u);
      const cross = smooth(0.14, -0.472, Math.sin(angle)) * smooth(0.09, -0.631, Math.cos(angle));
      const lift =
        1.27 - 0.85 * Math.cos(angle) + 0.42 * Math.sin(2 * angle) + mix(0.672 * cross, 4.162, updraft);
      // Ease out of a dive with room for both the downstroke and a crest.
      return 0.5 * (0.619 + lift + Math.hypot(lift - 0.619, 0.249));
    };
    const pitch =
      -0.178 * Math.atan2(height(story + 0.032, a + 0.01488) - height(story - 0.032, a - 0.01488), 0.078);
    base.position.set(
      4.328 + 4.393 * Math.sin(a),
      height(story, a),
      8.296 + 2.384 * Math.cos(a) + lane(story)
    );
    base.rotation.y = Math.atan2(4.393 * Math.cos(a), -2.384 * Math.sin(a) + dz / 0.465);
    pose(
      t,
      1,
      Math.sin(t * 13.948) * smooth(-0.13, 0.43, Math.sin(2.21 * t)),
      pitch,
      -0.193 - 0.116 * Math.sin(2 * a),
      0.123 * Math.sin(t * 2.1),
      0
    );
  });
  return [...perches, base];
}
