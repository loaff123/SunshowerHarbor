// Roped by hand from the last turn on the drum over both grooved sheaves.
// Axles run along local X on the drum and local Z on the lifting arm.
import {
  pi,
  tau,
  group,
  live,
  box,
  rod,
  cyl,
  beam,
  ring,
  path,
  ball,
  revolve,
  art,
  sheet,
  text,
  wood,
  metal,
  rope,
  rust,
  cement,
  iron,
  sides,
} from './model.js';
import { H } from './quay.js';
import { wind } from './hill.js';

const frame = rust(0x52686c),
  pumpkin = rust(0xcf6229),
  seal = 0x233740;
const steel = metal(0x938b79),
  brass = metal(0xd09b51);
const z = 0.108,
  h = 0.818;
function axis(p, c, x, y, u, r, w, n = 24) {
  return rod(p, c, [x - w * 0.5, y, u], [x + w * 0.5, y, u], r, r, n);
}

function winding(p) {
  axis(p, iron, 0, h, z, 0.065, 1.146);
  axis(p, frame, 0, h, z, 0.164, 0.679);
  for (let j = -10; j <= 10; j++) ring(p, rope(0x97613c), j * 0.03063, h, z, 0.184, 0.0165, 0, pi / 2, 27, 7);
  const turns = 11,
    pts = [];
  for (let j = -turns * 30; j <= 0; j++) {
    const theta = (tau * j) / 30;
    pts.push([0.012 + (j * 0.028) / 30, h + 0.214 * Math.sin(theta), z - 0.214 * Math.cos(theta)]);
  }
  path(p, rope(0xb07640), pts, 0.0144, turns * 30, 7);
  // Fixed A frames stand outside the rotating flanges.
  for (let s of sides) {
    const x = 0.414 * s;
    axis(p, pumpkin, 0.345 * s, h, z, 0.329, 0.039, 36);
    ring(p, frame, 0.366 * s, h, z, 0.309, 0.014, 0, pi / 2, 36);
    ring(p, metal(0x9b4528), 0.365 * s, h, z, 0.235, 0.006, 0, pi / 2, 32);
    for (let j = 0; j < 6; j++) {
      const a = (tau * j) / 6;
      const y = h + 0.268 * Math.sin(a),
        u = z + 0.268 * Math.cos(a);
      axis(p, seal, 0.368 * s, y, u, 0.022, 0.009, 12);
      axis(p, brass, 0.377 * s, y, u, 0.015, 0.016, 6);
    }
    box(p, frame, x, 0.372, z - 0.035, 0.124, 0.049, 0.651, 0.008);
    for (let j of sides) {
      const u = z - 0.035 + j * 0.293;
      beam(p, frame, [x, 0.375, u], [x, h, z], 0.063, 0.071, 0.009);
      const v = u + 0.022 * j;
      cyl(p, steel, x, 0.404, v, 0.041, 0.015);
      cyl(p, iron, x, 0.419, v, 0.029, 0.027, 0.029, 6);
      cyl(p, steel, x, 0.439, v, 0.014, 0.016, 0.014, 10);
    }
    axis(p, frame, x, h, z, 0.129, 0.087);
    axis(p, seal, 0.465 * s, h, z, 0.09, 0.035);
    axis(p, brass, 0.481 * s, h, z, 0.074, 0.017);
    cyl(p, steel, x, h + 0.128, z, 0.023, 0.048, 0.016, 8);
  }
}

function ratchet(p) {
  const x = -0.512;
  axis(p, frame, x, h, z, 0.194, 0.037, 48);
  ring(p, steel, x - 0.021, h, z, 0.177, 0.007, 0, pi / 2, 36, 5);
  for (let j = 0; j < 28; j++) {
    const a = (j * tau) / 28;
    const g = group(p, x, h, z);
    g.rotation.x = a;
    box(g, frame, 0, 0.201, -0.005, 0.039, 0.037, 0.031, 0.003).rotation.x = 0.211;
    if (j % 4 === 0) {
      box(g, rust(0x738078), -0.021, 0.108, 0, 0.018, 0.105, 0.023, 0.004);
      axis(g, seal, -0.021, 0.142, 0.021, 0.011, 0.016, 10);
    }
  }
  axis(p, seal, -0.541, h, z, 0.081, 0.047, 20);
  axis(p, steel, -0.57, h, z, 0.059, 0.032, 6);
  axis(p, iron, -0.589, h, z, 0.027, 0.016, 8);
  // Riveted anti-reverse pawl and a small thumb release.
  rod(p, steel, [-0.419, 0.63, -0.104], [-0.549, 0.63, -0.104], 0.043);
  beam(p, frame, [x, 0.63, -0.104], [x, 0.783, -0.095], 0.043, 0.04, 0.007);
  beam(p, iron, [x, 0.779, -0.095], [x, 0.802, -0.078], 0.035, 0.025);
  beam(p, frame, [x, 0.657, -0.102], [x, 0.568, -0.227], 0.033, 0.031);
  box(p, pumpkin, x, 0.566, -0.228, 0.052, 0.049, 0.071, 0.016);
  axis(p, brass, -0.555, 0.63, -0.104, 0.023, 0.027, 6);
  // Tapered handgrip, spindle, end caps and two brass ferrules.
  axis(p, iron, 0.533, h, z, 0.093, 0.082);
  axis(p, steel, 0.579, h, z, 0.044, 0.024, 6);
  beam(p, rust(0x385259), [0.538, h, z], [0.538, 0.543, 0.294], 0.044, 0.064, 0.012);
  axis(p, iron, 0.653, 0.543, 0.294, 0.038, 0.284);
  axis(p, steel, 0.543, 0.543, 0.294, 0.053, 0.051);
  const grip = group(p, 0.596, 0.543, 0.294);
  grip.rotation.z = -pi / 2;
  revolve(
    grip,
    wood(0xb15628),
    0,
    0,
    0,
    [
      [0.037, 0],
      [0.051, 0.011],
      [0.052, 0.027],
      [0.042, 0.057],
      [0.045, 0.133],
      [0.057, 0.156],
      [0.057, 0.166],
      [0.048, 0.178],
      [0.038, 0.186],
    ],
    20
  );
  for (let y of [0.003, 0.181]) cyl(grip, brass, 0, y, 0, 0.046, 0.011);
  cyl(grip, steel, 0, 0.198, 0, 0.027, 0.011, 0.027, 6);
}

const lineZ = z - 0.214;
const ropeY = 2.367,
  railY = 2.207;
const head = 0.118,
  tip = 1.598,
  radius = 0.106;
function sheave(p, x) {
  const g = group(p, x, ropeY, lineZ);
  // Offset each mounting pin away from its vertical run of cable.
  const pin = x === head ? 0.011 : -0.11;
  for (let s of sides) {
    const z = s * 0.039;
    cyl(g, frame, 0, 0, z, 0.117, 0.024, 0.12, 28).rotation.x = pi / 2;
    ring(g, iron, 0, 0, s * 0.056, 0.09, 0.006, 0, 0, 26, 6);
    const k = 0.078 * s;
    beam(g, pumpkin, [0, 0, k], [pin, railY - ropeY, k], 0.067, 0.029, 0.008);
    rod(g, steel, [pin, railY - ropeY + 0.025, k], [pin, railY - ropeY + 0.025, -0.188], 0.029);
  }
  cyl(g, steel, 0, 0, 0, 0.092, 0.063, 0.092, 28).rotation.x = pi / 2;
  rod(g, seal, [0, 0, -0.102], [0, 0, 0.102], 0.046, 0.046, 18);
  for (let s of sides) rod(g, brass, [0, 0, 0.099 * s], [0, 0, 0.117 * s], 0.034, 0.034, 6);
}
function hoistCable(p) {
  // The outgoing cable meets the drum at the tangent. It wraps a quarter
  // circle around each sheave. Straight sections use the same cord radius.
  const line = rope(0x604330),
    thick = 0.013;
  const arc = (x, t0) => {
    const pts = Array.from({ length: 13 }, (_, j) => {
      const angle = t0 - (j * pi) / 24;
      return [x + radius * Math.cos(angle), ropeY + radius * Math.sin(angle), lineZ];
    });
    path(p, line, pts, thick, 14, 8);
  };
  rod(p, line, [head - radius, h, lineZ], [head - radius, ropeY, lineZ], thick);
  arc(head, pi);
  rod(p, line, [head, ropeY + radius, lineZ], [tip, ropeY + radius, lineZ], thick);
  arc(tip, pi / 2);
}
function hook(p, updates) {
  const g = live(p, tip + radius, ropeY, lineZ);
  rod(g, rope(0x604330), [0, 0, 0], [0, -1.099, 0], 0.013);
  for (let i = 0; i < 2; i++) cyl(g, iron, 0, -1.037 - i * 0.044, 0, 0.024, 0.035);
  revolve(
    g,
    rust(0xd94218),
    0,
    -1.22,
    0,
    [
      [0.039, -0.012],
      [0.078, -0.007],
      [0.082, 0.012],
      [0.042, 0.129],
      [0.029, 0.157],
      [0.012, 0.159],
    ],
    18
  );
  cyl(g, iron, 0, -1.251, 0, 0.033, 0.076);
  cyl(g, steel, 0, -1.227, 0, 0.076, 0.019);
  cyl(g, brass, 0, -1.262, 0, 0.043, 0.021, 0.047, 8);
  const claw = live(g, 0, -1.275, 0);
  path(
    claw,
    frame,
    [
      [0, 0.005, 0],
      [0, -0.056, 0],
      [-0.064, -0.112, 0],
      [-0.073, -0.167, 0],
      [-0.054, -0.205, 0],
      [-0.006, -0.224, 0],
      [0.061, -0.218, 0],
      [0.099, -0.173, 0],
      [0.111, -0.111, 0],
    ],
    0.026,
    26,
    9
  );
  rod(claw, steel, [0.111, -0.12, 0], [0.105, -0.078, 0], 0.026, 0.007, 9);
  rod(claw, steel, [0.006, -0.037, 0], [0.102, -0.114, 0], 0.009);
  rod(claw, brass, [0.011, -0.042, -0.029], [0.011, -0.042, 0.029], 0.013);
  updates.push((t) => {
    const gust = wind(-5.57, 7.41, t);
    g.rotation.order = 'YXZ';
    g.rotation.z = 0.009 * Math.sin(t * 2.778) - 0.034 * gust;
    g.rotation.x = 0.012 * Math.sin(t * 2.743 + 0.48) + 0.024 * gust;
    claw.rotation.y = 0.089 + 0.257 * Math.sin(t * 0.816) + 0.381 * gust;
  });
}
function derrick(p) {
  const back = -0.321,
    x = -0.239;
  path(
    p,
    pumpkin,
    [
      [x, 0.347, back],
      [x, 1.045, back],
      [x + 0.042, 1.862, back],
      [-0.161, 2.051, back],
      [0.019, 2.197, back],
      [0.322, railY, back],
      [1.557, railY, back],
    ],
    0.074,
    42,
    14
  );
  axis(p, seal, 1.539, railY, back, 0.083, 0.071, 16);
  rod(p, frame, [x + 0.023, 1.265, back], [1.029, railY, back], 0.046, 0.037, 12);
  for (let y of [0.424, 0.994, 1.311]) cyl(p, frame, x + (y > 1.2 ? 0.019 : 0), y, back, 0.088, 0.088);
  cyl(p, pumpkin, x, 0.384, back, 0.12, 0.069);
  for (let u of [0.063, 0.756, 1.41]) axis(p, frame, u, railY, back, 0.085, 0.043);
  const tag = art('loadplate', 352, 104, (c, w, h) => {
    c.fillStyle = '#e5ce83';
    c.fillRect(0, 0, w, h);
    c.lineWidth = 4;
    c.strokeStyle = '#795037';
    c.strokeRect(8, 8, w - 16, h - 16);
    text(c, '定格荷重  200 kg', w / 2, h / 2, 52, '#503830', w - 57);
  });
  box(p, frame, 0.437, railY, back, 0.517, 0.157, 0.151, 0.012);
  for (let s of sides) {
    sheet(p, tag, 0.437, railY, back + s * 0.077, 0.497, 0.135, s < 0 ? pi : 0);
    for (let k of sides) ball(p, steel, 0.437 + k * 0.225, railY, back + s * 0.079, 0.008);
  }
  for (let x of [head, tip]) sheave(p, x);
  hoistCable(p);
}
export function winch(root, updates) {
  const p = group(root, -7.192, H, 6.836, -0.413);
  box(p, cement(0x8b9393), 0, 0.134, 0, 1.319, 0.268, 0.956, 0.019);
  box(p, seal, 0, 0.279, 0, 1.137, 0.023, 0.88);
  box(p, frame, 0, 0.319, 0, 1.127, 0.065, 0.876, 0.012);
  for (let s of sides)
    for (let j of sides) {
      const x = s * 0.51,
        v = j * 0.368;
      cyl(p, seal, x, 0.354, v, 0.04, 0.009);
      cyl(p, steel, x, 0.371, v, 0.032, 0.026, 0.032, 6);
      cyl(p, iron, x, 0.386, v, 0.018, 0.017, 0.018, 9);
    }
  winding(p);
  ratchet(p);
  derrick(p);
  hook(p, updates);
}
