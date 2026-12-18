// The little hermit lives on the flat sand between the star and the anchor.
// Its shell grows along a logarithmic helix. Earlier whorls remain visible
// around the high spire, and the last turn opens into a double lip.
import { V, tau, live, skin, ball, rod, path, paint, glow, metal, sides, smooth, mix } from './model.js';
import { seabedHeight } from './sand.js';
const coral = paint(0xf05b2f, 65),
  amber = paint(0xff902f, 65),
  porcelain = 0xffe2a2;
const lacquer = metal(0x932c27),
  sable = 0x242432;

function whelk(p) {
  const axis = V(0.69, 0.698, -0.192).normalize(),
    rad = V(0.698, -0.69, 0).normalize();
  const tangent = V().crossVectors(axis, rad);
  const origin = V(0, 0.126, -0.074).addScaledVector(rad, -0.114);
  function loop(angle, thick = 1, lip = 0) {
    const shrink = Math.exp(-0.134 * angle);
    const radial = rad.clone().multiplyScalar(Math.cos(angle)).addScaledVector(tangent, Math.sin(angle));
    const c = origin
      .clone()
      .addScaledVector(radial, 0.114 * shrink)
      .addScaledVector(axis, 0.239 * (1 - shrink));
    c.z += 0.105 * Math.exp(-1.619 * angle) + lip;
    const row = [];
    for (let i = 0; i < 40; i++) {
      const a = (tau * i) / 40;
      const wrinkled = 1 + 0.017 * Math.sin(23 * angle + 0.712 * Math.sin(a)) + 0.019 * Math.cos(11 * a);
      const r = shrink * 0.109 * thick * wrinkled;
      row.push(
        c
          .clone()
          .addScaledVector(radial, Math.sin(a) * r)
          .addScaledVector(axis, Math.cos(a) * r * 1.091)
          .toArray()
      );
    }
    return row;
  }
  const rows = [];
  for (let j = 0; j <= 224; j++) {
    const u = j / 224;
    rows.push(loop(25.83 * (0.341 * u + 0.659 * u * u)));
  }
  for (let row of rows) row.push(row[0]);
  skin(p, paint(0xffedc4, 64), rows);
  skin(
    p,
    0xffe6b5,
    [
      loop(0, 1.019, -0.015),
      loop(0, 1.059, 0.002),
      loop(0, 1.021, 0.013),
      loop(0, 0.94, 0.016),
      loop(0, 0.881, 0.009),
    ],
    true
  );
  skin(p, 0x9e5738, [loop(0, 0.881, 0.009), loop(0, 0.79, -0.033), loop(0, 0.6, -0.069)], true);
  ball(p, 0x672c29, 0, 0.128, -0.01, 0.093, 0.089, 0.032, 21);
  ball(p, porcelain, ...origin.addScaledVector(axis, 0.237).toArray(), 0.008, 0.008, 0.008, 12);
}
function limb(p, a, b, r, rt, band = true, joint = lacquer) {
  rod(p, coral, a, b, r, rt, 10);
  if (band) {
    const lerp = (t) => a.map((x, j) => mix(x, b[j], t));
    rod(p, porcelain, lerp(0.632), lerp(0.771), mix(r, rt, 0.632) * 1.09, mix(r, rt, 0.771) * 1.09, 10);
  }
  ball(p, joint, ...b, rt * 1.09, rt * 1.08, rt * 1.09, 16);
}
function walkingLegs(p) {
  // The two posterior pairs are tucked inside to support the shell.
  for (let s of sides)
    for (let i = 0; i < 2; i++) {
      const dz = -i * 0.118;
      const hip = [0.043 * s, 0.108, 0.102 + dz * 0.108];
      const knee = [(0.165 + 0.039 * i) * s, 0.152 - i * 0.024, 0.151 + dz * 0.69];
      const wrist = [s * (0.211 + 0.051 * i), 0.063, 0.185 + dz * 1.51];
      const toe = [s * (0.247 + 0.049 * i), 0.01, 0.213 + dz * 2.203];
      limb(p, hip, knee, 0.017, 0.021, true, amber);
      limb(p, knee, wrist, 0.019, 0.011);
      limb(p, wrist, toe, 0.012, 0.008);
      rod(p, porcelain, toe, [s * (0.248 + 0.049 * i), 0.0001, toe[2] + 0.016], 0.009, 0.0018, 9);
      for (let j = 0; j < 3; j++)
        ball(p, porcelain, knee[0] + s * 0.0206, knee[1] + 0.01 - j * 0.007, knee[2] + j * 0.004, 0.0027);
    }
}
// Oval sections give each finger a rounded outer surface and a narrow,
// serrated biting edge. Only the upper dactyl pivots on the palm.
function pincer(hand, top) {
  const a = top ? 1 : -1;
  const base = top ? 0.049 : 0;
  const profile = [
    [0.035, 0.016, 0.028, 0.017],
    [0.051, 0.019, 0.028, 0.021],
    [0.063, 0.021, 0.025, 0.019],
    [0.077, 0.022, 0.021, 0.015],
    [0.088, 0.021, 0.019, 0.012],
    [0.097, 0.019, 0.017, 0.01],
    [0.104, 0.0165, 0.014, 0.009],
    [0.112, 0.013, 0.012, 0.008],
    [0.119, 0.009, 0.009, 0.006],
    [0.123, 0.005, 0.006, 0.004],
    [0.124, 0.003, 0.0018, 0.0014],
    [0.124, 0.003, 0, 0],
  ];
  const rows = profile.map(([z, y, w, h]) =>
    Array.from({ length: 18 }, (_, i) => {
      const t = (tau * i) / 18,
        v = Math.sin(t);
      return [w * Math.cos(t), a * (y + h * v * (v < 0 ? 0.72 : 1)) - (top ? 0.017 : 0), z - base];
    })
  );
  skin(hand, top ? coral : amber, rows.slice(0, 5), true);
  skin(hand, porcelain, rows.slice(4), true);
  for (let j = 0; j < 3; j++) {
    const z = 0.076 + j * 0.011;
    ball(
      hand,
      porcelain,
      0,
      a * (0.0116 - 0.0007 * j) - (top ? 0.017 : 0),
      z - base,
      0.009 - 0.001 * j,
      0.0052 - 0.00045 * j,
      0.0053,
      12
    );
  }
}
function claw(p, s) {
  const arm = live(p, s * 0.042, 0.094, 0.088);
  const big = s < 0,
    k = big ? 1 : 0.781;
  arm.scale.setScalar(k);
  const bend = [0.072 * s, -0.011, 0.065],
    end = [0.081 * s, -0.031, 0.127];
  limb(arm, [0, 0, 0], bend, 0.018, 0.021);
  limb(arm, bend, end, 0.023, 0.019, false);
  const hand = live(arm, ...end, (big ? -0.753 : -0.61) * s);
  ball(hand, amber, 0, 0, 0.028, 0.048, 0.041, 0.064, 20);
  ball(hand, coral, 0, 0.009, 0.029, 0.047, 0.041, 0.058, 20);
  for (let j = -2; j <= 2; j++)
    for (let d of [0, 1]) {
      const z = 0.026 + j * 0.012;
      const y = 0.047 - 0.002 * j * j - 0.004 * d;
      ball(hand, porcelain, s * (0.008 + 0.014 * d), y, z + 0.005 * d, 0.0035, 0.0037, 0.0043, 9);
    }
  pincer(hand, false);
  const closing = live(hand, 0, 0.017, 0.049);
  pincer(closing, true);
  return { arm, closing, s };
}
export function hermit(bed, school, updates) {
  const x = 2.27,
    z = 11.244;
  const shell = live(bed, x, seabedHeight(x, z), z, 0.177);
  whelk(shell);
  walkingLegs(shell);
  ball(shell, coral, 0, 0.103, 0.064, 0.079, 0.057, 0.084, 18);
  const head = live(shell, 0, 0.126, 0.079);
  head.name = 'Hermit crab';
  ball(head, coral, 0, -0.012, -0.032, 0.085, 0.073, 0.113, 24);
  ball(head, amber, 0, 0.002, -0.014, 0.081, 0.057, 0.085, 24);
  const stalks = [],
    feelers = [];
  for (let s of sides) {
    const eye = live(head, s * 0.029, 0.035, 0.048);
    stalks.push([eye, s]);
    limb(eye, [0, 0, 0], [s * 0.015, 0.064, 0.029], 0.009, 0.014);
    ball(eye, amber, 0.015 * s, 0.069, 0.031, 0.028, 0.029, 0.026, 18);
    ball(eye, sable, 0.015 * s, 0.075, 0.041, 0.024, 0.026, 0.023, 20);
    ball(eye, glow(0xfffbed), 0.015 * s - 0.007, 0.083, 0.061, 0.007, 0.007, 0.004, 12);
    ball(eye, 0x537e99, 0.015 * s + 0.004, 0.064, 0.061, 0.005, 0.003, 0.003, 10);
    const whisker = live(head, 0.049 * s, 0.023, 0.05);
    feelers.push([whisker, s]);
    path(
      whisker,
      0xe77a29,
      [
        [0, 0, 0],
        [s * 0.033, 0.013, 0.035],
        [s * 0.073, 0.051, 0.07],
        [s * 0.12, 0.087, 0.095],
        [s * 0.161, 0.119, 0.107],
      ],
      0.00255,
      12,
      5
    );
    ball(whisker, porcelain, 0.161 * s, 0.119, 0.107, 0.0044);
    path(
      whisker,
      amber,
      [
        [0, 0, 0],
        [s * 0.031, 0.01, 0.028],
        [s * 0.069, 0.021, 0.056],
        [s * 0.112, 0.028, 0.074],
      ],
      0.0019,
      10,
      5
    );
    ball(head, 0xffcf6a, s * 0.016, -0.012, 0.071, 0.014, 0.026, 0.012, 15);
  }
  const arms = sides.map((s) => claw(shell, s));
  // A shadow passing over the sand draws in the antennae and the claws.
  // Sample the actual shoal, including changes caused by a nearby viewer.
  updates.push((t) => {
    let cover = 0,
      watch = 0;
    for (let fish of school) {
      const q = fish.position;
      const d = (q.x - x) ** 2 + (q.z - z) ** 2;
      if (d > 4) continue;
      const w = Math.exp(-2.43 * d);
      cover += w;
      watch += w * (q.x - x);
    }
    const shy = smooth(0.125, 1.015, cover);
    head.position.z = 0.079 - 0.039 * shy;
    head.position.y = 0.126 - 0.011 * shy + 0.0027 * Math.sin(t * 3.01);
    head.rotation.y = 0.085 * Math.sin(1.82 * t) + 0.24 * Math.tanh(watch * 3);
    for (let [eye, s] of stalks) {
      eye.rotation.x = 0.136 * Math.sin(2.176 * t + s * 0.129) + 0.559 * shy;
      eye.rotation.z = 0.153 * Math.cos(1.575 * t + s * 0.656) + 0.032 * shy * s;
    }
    for (let [whisker, s] of feelers) {
      whisker.rotation.y = 0.238 * Math.sin(3.182 * t + s * 1.192) - 0.324 * shy * s;
      whisker.rotation.x = 0.102 * Math.sin(8.52 * t + s) - 0.204 * shy;
    }
    for (let { arm, closing, s } of arms) {
      const f = 0.5 + 0.5 * Math.sin(1.41 * t + s * 1.37);
      arm.rotation.x = -0.054 - f * 0.165 - shy * 0.048;
      arm.rotation.y = s * (0.074 * Math.cos(1.47 * t) - 0.09 * shy);
      closing.rotation.x = -0.021 - 0.524 * f * f * (1 - shy);
    }
  });
}
