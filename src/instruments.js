// One set of manoeuvring signals for the controls, the stern gear and the
// instruments. They can be evaluated in any order, directly from story time.
import {
  T,
  pi,
  tau,
  group,
  live,
  box,
  cyl,
  rod,
  ring,
  ball,
  skin,
  wood,
  metal,
  iron,
  brass,
  art,
  text,
  sides,
  clamp,
  smooth,
} from './model.js';
import { phase, sailing } from './motion.js';
import { seabedHeight } from './sea.js';
import { U } from './light.js';

const chrome = metal(0xb1c1bb),
  rubber = 0x1e3239;
U.instruments = { value: [new T.Vector4(), new T.Vector4(), new T.Vector4()] };
U.wipe = { value: new T.Vector2() };
U.digits = {
  value: art('panel-glyphs', 640, 90, (g) => {
    for (let i = 0; i < 10; i++)
      text(g, String(i), 32 + i * 64, 47, 75, 'white', 60, 700, 'center', 'Consolas,monospace');
  }).map,
};
const helm = { rudder: 0, advance: 0, prop: 0, lever: 0, drive: 0, sweep: 0 };
export function manoeuvre(t) {
  const a = phase(t);
  const before = sailing(t - 0.368),
    after = sailing(t + 0.737);
  const delta = after.angle - before.angle;
  // Preview the turn slightly, then ease the rudder back to midships.
  helm.rudder = Math.tanh(1.41 * Math.atan2(Math.sin(delta), Math.cos(delta)));
  helm.drive = smooth(46.76, 47.72, a) * smooth(82.9, 81.83, a);
  helm.lever = smooth(47.22, 51.576, a) * smooth(82.59, 78.3, a);
  // Analytic integral of the speed ramps: no accumulated frame time.
  const ramp = (x, w) => (x <= 0 ? 0 : x >= w ? x - w * 0.5 : w * ((x / w) ** 3 - 0.5 * (x / w) ** 4));
  const rotation = ramp(a - 47.09, 3.8) - ramp(a - 78.6, 3.8);
  helm.prop = (rotation * tau * 76) / 31.51;
  helm.advance = (1.943 * Math.hypot(after.x - before.x, after.z - before.z)) / 1.105;
  const w = clamp(a - 46.497, 0, 37.26) % 7.452;
  const progress = clamp(w / 1.255);
  helm.sweep = 0.5 - 0.5 * Math.cos(tau * progress);
  const edge = progress < 0.5 ? helm.sweep : 1;
  const strength = smooth(0, 0.113, w) * smooth(4.634, 1.482, w);
  U.wipe.value.set(0.353 * Math.sin(0.447 * (2 * edge - 1)), strength);
}

function propeller(parent) {
  cyl(parent, metal(0xb38a52), 0, 0, -0.01, 0.052, 0.108, 0.042, 20).rotation.x = pi / 2;
  ball(parent, brass, 0, 0, -0.066, 0.029, 0.029, 0.027, 12);
  for (let j = 0; j < 3; j++) {
    const f = group(parent);
    f.rotation.z = (tau * j) / 3;
    const rows = [];
    // Swept blade, high pitch at the hub, thinner and flatter at its tip.
    for (const [r, w, skew, beta] of [
      [0.037, 0.023, -0.008, 0.942],
      [0.071, 0.042, -0.015, 0.804],
      [0.128, 0.061, -0.018, 0.662],
      [0.169, 0.059, -0.006, 0.574],
      [0.196, 0.044, 0.013, 0.464],
      [0.208, 0.021, 0.029, 0.399],
      [0.211, 0.003, 0.041, 0.357],
    ]) {
      const chord = [];
      for (let k = 0; k < 16; k++) {
        const u = Math.cos((k * tau) / 16),
          v = Math.sin((k * tau) / 16);
        const camber = 0.009 * (1 - u * u),
          t = v * (0.009 - 0.03 * r) + camber;
        chord.push([
          u * w * Math.cos(beta) + skew + t * Math.sin(beta),
          r,
          t * Math.cos(beta) - u * w * Math.sin(beta),
        ]);
      }
      rows.push(chord);
    }
    skin(f, metal(0xc79755), rows, true);
  }
}
export function outboardLeg(p) {
  const navy = metal(0x294554);
  for (const d of sides) {
    box(p, iron, d * 0.147, 0.32, -2.312, 0.064, 0.469, 0.199, 0.025);
    rod(p, chrome, [d * 0.131, 0.154, -2.329], [d * 0.132, 0.468, -2.501], 0.031);
  }
  box(p, navy, 0, -0.204, -2.51, 0.156, 0.452, 0.216, 0.038);
  box(p, navy, 0, -0.339, -2.563, 0.326, 0.033, 0.449, 0.015);
  ball(p, navy, 0, -0.477, -2.511, 0.087, 0.094, 0.174);
  box(p, navy, 0, -0.596, -2.53, 0.035, 0.241, 0.153, 0.014).rotation.x = -0.201;
  const prop = group(p, 0, -0.471, -2.707);
  prop.scale.setScalar(0.697);
  propeller(prop);
}
export function sternGear(p, i, updates) {
  // Keep the after face of the propeller forward of the stock through a turn.
  rod(p, iron, [0, -0.474, -1.624], [0, -0.467, -2.175], 0.042);
  const prop = (i === 0 ? live : group)(p, 0, -0.471, -2.133);
  propeller(prop);
  // Pintles and gudgeons bridging stock to the transom.
  for (let h of [-0.126, 0.121]) {
    box(p, iron, 0, h, -2.206, 0.158, 0.067, 0.267, 0.009);
    cyl(p, chrome, 0, h, -2.32, 0.065, 0.103, 0.065, 14);
    for (let d of sides) ball(p, brass, d * 0.079, h, -2.246, 0.009);
  }
  cyl(p, iron, 0, 0.059, -2.32, 0.034, 0.246, 0.034);
  const stock = (i === 0 ? live : group)(p, 0, -0.286, -2.32);
  cyl(stock, chrome, 0, 0.058, 0, 0.039, 0.436, 0.039);
  box(stock, 0x243e4b, 0, -0.123, -0.062, 0.06, 0.422, 0.266, 0.026);
  box(stock, iron, 0, 0.041, -0.043, 0.073, 0.047, 0.234, 0.011);
  if (i === 0)
    updates.push(() => {
      prop.rotation.z = helm.prop;
      stock.rotation.y = -0.55 * helm.rudder;
    });
}

export function wheel(g, i, updates) {
  const axis = (i === 0 ? live : group)(g, 0.151, 1.017, 0.134);
  axis.rotation.x = 0.25;
  cyl(axis, chrome, 0, 0, 0.093, 0.066, 0.256, 0.054, 24).rotation.x = pi / 2;
  ring(axis, wood(0xba7141), 0, 0, 0, 0.203, 0.019, 0, 0, 54, 9);
  ring(axis, chrome, 0, 0, 0, 0.181, 0.007, 0, 0, 39);
  ring(axis, metal(0xc88a54), 0, 0, -0.015, 0.203, 0.0023, 0, 0, 52, 4);
  for (let j = 0; j < 6; j++) {
    const a = group(axis);
    a.rotation.z = (j * pi) / 3 + 0.15;
    cyl(a, chrome, 0, 0.119, 0, 0.012, 0.129, 0.01, 8);
    ball(a, wood(0x9c4d2c), 0, 0.216, 0, 0.018, 0.033, 0.017, 10);
    cyl(a, brass, 0, 0.174, 0, 0.013, 0.023, 0.011, 9);
    ball(a, iron, 0, 0.044, -0.042, 0.004, 0.004, 0.004, 6);
  }
  const handle = group(axis);
  handle.rotation.z = 0.736;
  cyl(handle, chrome, 0, 0.193, -0.039, 0.013, 0.062, 0.017, 10).rotation.x = pi / 2;
  ball(handle, wood(0x8e4b2b), 0, 0.194, -0.076, 0.028, 0.028, 0.039, 12);
  ring(handle, brass, 0, 0.194, -0.053, 0.019, 0.003, 0, 0, 12, 5);
  cyl(axis, brass, 0, 0, -0.011, 0.05, 0.054, 0.056).rotation.x = pi / 2;
  ball(axis, iron, 0, 0, -0.04, 0.031, 0.031, 0.012, 20);
  ball(axis, brass, 0, 0.01, -0.051, 0.005, 0.007, 0.002, 6);

  box(g, iron, 0.389, 1.123, 0.371, 0.089, 0.06, 0.176, 0.009);
  const levers = [];
  for (let j = 0; j < 2; j++) {
    const x = 0.366 + j * 0.048;
    box(g, rubber, x, 1.154, 0.371, 0.024, 0.006, 0.134, 0.003);
    const lever = (i === 0 ? live : group)(g, x, 1.149, 0.371);
    rod(lever, chrome, [0, 0, 0], [0, 0.131, 0], 0.009);
    ball(lever, j ? 0xc9452d : iron, 0, 0.132, 0, 0.022, 0.027, 0.022);
    lever.rotation.x = j ? -0.209 : -0.46;
    levers.push(lever);
  }
  if (i === 0)
    updates.push(() => {
      axis.rotation.z = -1.94 * helm.rudder;
      levers[0].rotation.x = -0.46 + 0.807 * helm.drive;
      levers[1].rotation.x = -0.209 + 0.621 * helm.lever;
    });
}

export function wiper(g, x, i, j, updates) {
  // Twin-arm parallel linkage keeps the rubber vertical throughout the sweep.
  // Mounting point and position are on the same sloping plane as the screen.
  const tilt = -0.117,
    c = Math.cos(tilt),
    s = Math.sin(tilt);
  const local = (pt, u, v, w) => pt.set(x + u, 1.642 + c * v - s * w, 0.72 + s * v + c * w);
  const make = i === 0 ? live : group;
  const base = group(g);
  local(base.position, 0, -0.343, 0.029);
  base.rotation.x = tilt;
  const arm = make(g);
  local(arm.position, 0, -0.343, 0.047);
  const blade = make(g);
  blade.rotation.x = tilt;
  for (const d of sides) {
    cyl(base, chrome, d * 0.015, 0, 0.001, 0.017, 0.043, 0.014, 10).rotation.x = pi / 2;
    rod(arm, d === 1 ? iron : rubber, [d * 0.015, 0, 0], [d * 0.015, 0.353, 0], 0.00685, 0.005, 7);
    ball(arm, chrome, d * 0.015, 0, 0.008, 0.008, 0.008, 0.007, 9);
  }
  box(blade, rubber, 0, 0.016, 0.009, 0.015, 0.523, 0.011, 0.004);
  box(blade, iron, 0, 0.016, 0.02, 0.009, 0.433, 0.012, 0.004);
  box(blade, chrome, 0, 0, 0.032, 0.051, 0.022, 0.032, 0.004);
  function at(k) {
    const a = 0.447 * (1 - 2 * k);
    arm.rotation.set(tilt, 0, a, 'XYZ');
    local(blade.position, -0.353 * Math.sin(a), -0.343 + 0.353 * Math.cos(a), 0.001);
  }
  at(0);
  if (i === 0) updates.push(() => at(helm.sweep));
}

export function telemetry(p, i) {
  p.updateWorldMatrix(true, false);
  U.worldToCabin.value[i].copy(p.matrixWorld).invert();
  const heading = (540 - (p.rotation.y * 180) / pi) % 360;
  const depth = p.position.y - seabedHeight(p.position.x, p.position.z);
  U.instruments.value[i].set(
    heading,
    i === 0 ? helm.advance : 0,
    depth,
    i === 0 ? 12.8 + 1.12 * helm.drive : 12.7
  );
}
