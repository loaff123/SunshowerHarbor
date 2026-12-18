// One local clock drives weather and traffic. All periodic actions are directly
// evaluable at arbitrary times (including a seek backwards during film export).
import { T, V, mix, smooth, clamp } from './model.js';
import { U } from './light.js';

export const loop = 96;
export const phase = (t) => ((t % loop) + loop) % loop;
export function weather(t) {
  const a = phase(t),
    b = phase(t + 16);
  U.gust.value = 23 - 6.23 * ((t + 17) % 30);
  U.cloud.value = 30 - 3.83 * (b - 37.21);
  const light = smooth(15, 20, a) * smooth(37, 31, a);
  U.rain.value =
    0.702 +
    0.094 * Math.sin(0.392 * t) +
    0.059 * Math.sin(0.85 * t) -
    0.424 * light +
    0.081 * smooth(32, 38, a) * smooth(46, 39, a);
  U.rainbow.value = smooth(21, 24, a) * smooth(28.5, 25, a);
}
const route = new T.CatmullRomCurve3(
  [
    [-0.755, 3.572],
    [1.51, 4.33],
    [4.167, 5.211],
    [6.419, 5.998],
    [8.196, 6.604],
    [9.134, 7.413],
    [9.24, 8.23],
    [8.29, 9.25],
    [6.115, 9.789],
    [3.227, 9.616],
    [1.081, 8.876],
    [0.071, 7.058],
    [0.166, 5.47],
    [0.59, 4.566],
    [1.012, 4.271],
    [1.51, 4.33],
    [3.121, 4.865],
  ].map(([x, z]) => V(x, 0, z)),
  false,
  'centripetal'
);
const distances = route.getLengths(1600);
const from = distances[100] / distances.at(-1),
  to = distances[1500] / distances.at(-1);
function journey(a) {
  const d = clamp((a - 47.75) / 34.65);
  const ramp = 0.126;
  let s = d;
  if (d < ramp) s = (d * d) / (2 * ramp);
  else if (d > 1 - ramp) s = 1 - ramp - ((1 - d) * (1 - d)) / (2 * ramp);
  else s = d - ramp * 0.5;
  return clamp(s / (1 - ramp));
}
export function sailing(t) {
  const a = phase(t),
    u = journey(a);
  const d = mix(from, to, u);
  const point = route.getPointAt(d),
    tan = route
      .getPointAt(d + 0.023)
      .sub(route.getPointAt(d - 0.023))
      .normalize();
  const strength = smooth(47.9, 51.6, a) * smooth(82.4, 78.3, a);
  const loose = smooth(46.18, 47.71, a) * smooth(84.43, 82.59, a);
  const yaw = 1.247,
    delta = Math.atan2(tan.x, tan.z) - yaw;
  const angle =
    yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * smooth(0.0, 0.04, u) * smooth(1, 0.96, u);
  return { x: point.x, z: point.z, angle, strength, loose };
}
export const swells = Array.from({ length: 9 }, () => new T.Vector4(0, 0, 0, 0));
const tracks = Array.from({ length: 15 }, () => new T.Vector4(0, 0, 0, 0));
U.swells = { value: swells };
U.tracks = { value: tracks };
const edges = tracks.map(() => new T.Vector4());
U.edges = { value: edges };
export function movingHull(t, boat = sailing(t)) {
  const lateral = 0.048 * Math.sin(t * 0.727 * 0.76);
  return {
    x: boat.x + lateral * Math.cos(boat.angle),
    z: boat.z - lateral * Math.sin(boat.angle),
    angle: boat.angle + 0.011 * Math.sin(t * 0.727 * 0.6),
    strength: boat.strength,
  };
}
export function navigationTime(t) {
  const boat = sailing(t);
  const hull = movingHull(t, boat);
  U.wake.value.set(hull.x, hull.z, hull.angle, hull.strength);
  crestsAt(t, swells);
  paintWake(t, boat);
}
export function crestsAt(t, fronts) {
  // Crests are born at fixed instants. Each expands outwards from its point of
  // emission, independent of the boat's *current* heading. Views, real-time
  // updates and out-of-order video frames thus see exactly the same disturbance.
  const step = 1.41;
  for (let i = 0; i < fronts.length; i++) {
    const age = (t % step) + i * step,
      a = sailing(t - age);
    const strength = a.strength * smooth(0, 0.94, age) * smooth(step * 9, step * 6.3, age);
    fronts[i].set(
      a.x - Math.sin(a.angle) * 0.79,
      a.z - Math.cos(a.angle) * 0.79,
      age * 1.188,
      strength * Math.exp(-age * 0.126)
    );
  }
  return fronts;
}
function paintWake(t, boat) {
  // Deposit three wakes in the water using the heading at emission. A
  // constant offset from the nearest point on the prop wash would cut
  // across the tight return turn and leave gaps next to the transom.
  for (let i = 0; i < tracks.length; i++) {
    const age = i * 0.48,
      a = i ? sailing(t - age) : boat;
    const theta = a.angle + 0.011 * Math.sin((t - age) * 0.727 * 0.6);
    const s = Math.sin(theta),
      c = Math.cos(theta);
    const lateral = 0.048 * Math.sin((t - age) * 0.727 * 0.76);
    const stern = 2.433 + 0.63 * (1 - Math.exp(-age * 0.875)) * a.strength;
    const x = a.x - s * stern + c * lateral,
      z = a.z - c * stern - s * lateral;
    tracks[i].set(x, z, age, a.strength * smooth(6.72, 1, age));
    const width = 1.648 + 0.226 * age;
    edges[i].set(x + c * width, z - s * width, x - c * width, z + s * width);
  }
}
export function crossedWave(x, z, fronts = swells) {
  let energy = 0;
  for (const q of fronts) {
    if (!q.w) continue;
    const d = Math.hypot(q.x - x, q.y - z) - q.z;
    energy += q.w * Math.exp(-d * d * 2.74) * Math.cos(d * 5.03);
  }
  return Math.tanh(energy * 1.181);
}
export function shipMotion(p, b, i, t, fronts = swells) {
  let x = b.x,
    z = b.z,
    theta = b.angle;
  const a = t * 0.727 + i * 1.76;
  let strength = 0;
  if (i === 0) {
    const nav = sailing(t);
    x = nav.x;
    z = nav.z;
    theta = nav.angle;
    strength = nav.strength;
  }
  let surge = i ? crossedWave(x, z, fronts) : 0;
  const wave =
    0.024 * Math.sin(2.46 * z + 1.1 * x - 1.73 * t) +
    0.015 * Math.sin(z * 4.45 - 2.38 * x + 2.21 * t) +
    0.008 * Math.cos(6.2 * x + 4.52 * z - 1.85 * t) +
    0.006 * Math.sin(8.8 * z - 2.25 * t);
  const heave = 0.024 * Math.cos(a * 1.43) + 0.67 * wave + 0.096 * surge;
  const lateral = Math.sin(a * 0.76) * 0.048 + (i === 1 ? 0.043 * Math.cos(a * 1.74) : 0.0);
  p.position.set(x + lateral * Math.cos(theta), heave, z - lateral * Math.sin(theta));
  p.rotation.x = 0.012 * Math.cos(a) + 0.004 * Math.cos(t * 2.1 + i) - strength * 0.031;
  p.rotation.z = 0.022 * Math.sin(a * 1.33) + 0.009 * Math.cos(a * 2) + 0.078 * surge;
  p.rotation.y = theta + 0.011 * Math.sin(a * 0.6);
}
