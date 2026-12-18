// Below the slipway: an Admiralty-pattern anchor and a line of interlocked
// chain. All dimensions in metres, including the bar diameter of each link.
import {
  T,
  V,
  pi,
  tau,
  group,
  box,
  ball,
  cyl,
  rod,
  ring,
  path,
  skin,
  quad,
  triangle,
  rust,
  rock,
  sides,
  rng,
  smooth,
  mix,
} from './model.js';
import { tyre } from './fittings.js';
import { seabedHeight as sand, chainRoute } from './sand.js';
const scale = rust(0x925031),
  patina = rust(0x78472a),
  wear = rust(0xae7340);
const ox = 3.656,
  oz = 11.224;
const tyreX = 0.448,
  tyreY = -2.231,
  tyreZ = 10.563,
  tilt = 0.255;

function anchor(p) {
  const g = group(p, ox, sand(ox, oz) + 0.064, oz, 0.738);
  g.rotation.order = 'YXZ';
  g.rotation.x = -pi / 2 + 0.016;
  rod(g, patina, [0, -0.023, 0], [0, 1.055, 0], 0.062, 0.043, 12);
  ring(g, scale, 0, 1.164, 0, 0.113, 0.025, 0, 0, 32, 9);
  rod(g, wear, [0, 0.953, 0], [0, 1.036, 0], 0.053, 0.059, 10);
  ball(g, patina, 0, 0.006, 0, 0.087, 0.076, 0.068, 16);
  for (let k = 0; k < 3; k++)
    rod(g, scale, [0, 0.131 + 0.028 * k, 0], [0, 0.144 + 0.028 * k, 0], 0.063, 0.063, 11);
  box(g, scale, 0, 0.793, 0, 0.128, 0.097, 0.14, 0.013);
  rod(g, wear, [-0.383, 0.793, 0], [0.383, 0.793, 0], 0.036, 0.036, 11);
  for (let s of sides) {
    rod(g, patina, [s * 0.118, 0.793, 0], [s * 0.383, 0.793, 0], 0.034, 0.022, 10);
    ball(g, scale, s * 0.391, 0.793, 0, 0.047, 0.046, 0.046, 12);
    rod(g, patina, [s * 0.068, 0.793, 0], [s * 0.088, 0.793, 0], 0.049, 0.046, 12);
    const arm = [
      [0.004, 0.016, 0.061],
      [0.113, 0.034, 0.054],
      [0.217, 0.083, 0.052],
      [0.304, 0.147, 0.049],
      [0.389, 0.246, 0.045],
      [0.432, 0.341, 0.042],
      [0.454, 0.43, 0.033],
    ];
    skin(
      g,
      patina,
      arm.map(([x, y, r], j) => {
        const a = 0.146 + (1.207 * j) / 6;
        return Array.from({ length: 10 }, (_, i) => {
          const v = (tau * i) / 10;
          return [
            s * (x - r * Math.cos(v) * Math.sin(a)),
            y + r * Math.cos(v) * Math.cos(a),
            r * Math.sin(v),
          ];
        });
      }),
      true
    );
    const corners = [
      [0.291, 0.327],
      [0.433, 0.307],
      [0.543, 0.274],
      [0.467, 0.556],
    ];
    for (let i = 0; i < 4; i++) {
      const [x, y] = corners[i],
        [u, v] = corners[(i + 1) % 4];
      quad(g, wear, [s * x, y, -0.016], [s * x, y, 0.016], [s * u, v, 0.016], [s * u, v, -0.016]);
      for (let side of sides)
        triangle(
          g,
          i % 2 ? scale : patina,
          [s * x, y, 0.016 * side],
          [s * u, v, 0.016 * side],
          [s * 0.434, 0.371, 0.048 * side]
        );
    }
    rod(g, scale, [s * 0.413, 0.308, 0.021], [s * 0.465, 0.532, 0.012], 0.021, 0.005, 8);
    cyl(g, wear, 0.057 * s, 0.767, 0.051, 0.019, 0.041, 0.019, 6).rotation.x = pi / 2;
  }
}
function ledge(x, z) {
  const y = sand(x, z) + 0.056;
  // The chain rests across the upper sidewall of the tilted tyre.
  const top =
    tyreY +
    Math.tan(tilt) * (z - tyreZ) +
    0.225 / Math.cos(tilt) +
    0.066 -
    0.024 * smooth(0.317, 0.101, Math.abs(x - tyreX));
  return mix(y, top, smooth(0.907, 0.411, Math.abs(x - tyreX)));
}

function chainLine() {
  const points = chainRoute.map(([x, z], i) => V(x, i < 3 ? [-0.711, -1.943, -2.32][i] : ledge(x, z), z));
  const guide = new T.CatmullRomCurve3(points);
  const stops = [...points.slice(0, 3)];
  for (let i = 60; i <= 240; i++) {
    const v = guide.getPoint(i / 240);
    v.y = ledge(v.x, v.z) + 0.038 * smooth(2.494, 2.879, v.x);
    stops.push(v);
  }
  const drape = new T.CatmullRomCurve3(stops);
  drape.arcLengthDivisions = 1750;
  return drape;
}

// Form each bar around two semicircular ends. The long sides stay straight
// and the cross-section stays round, including at the bends.
export function links() {
  const guide = chainLine(),
    length = guide.getLength(),
    inset = 0.177;
  const count = 59;
  // The first six links hang nearly taut from the ring. The rest settle
  // at a shorter pitch while crossing the sand and the shoulder of the tyre.
  const pitch = 0.196;
  const frames = [];
  for (let i = 0; i < count; i++) {
    const d = i < 6 ? inset + i * pitch : mix(inset + 6 * pitch, length - inset, (i - 6) / (count - 7));
    const u = d / length;
    const center = guide.getPointAt(u);
    const along = guide.getTangentAt(u);
    const side = V(-along.z, 0, along.x).normalize();
    const raised = V().crossVectors(side, along);
    const roll =
      0.785 * smooth(0.0, 0.238, u) +
      (0.785 - (count % 2 === 0 ? 1.571 : 0)) * smooth(0.935, 1, u) +
      (i * pi) / 2;
    const across = side.multiplyScalar(Math.cos(roll)).addScaledVector(raised, Math.sin(roll));
    const path = [];
    for (let end = 0; end < 2; end++)
      for (let j = 0; j <= 9; j++) {
        const a = pi * (j / 9 - 0.5 + end);
        const f = (end ? -0.056 : 0.056) + 0.06 * Math.cos(a);
        const g = 0.06 * Math.sin(a);
        path.push(center.clone().addScaledVector(along, f).addScaledVector(across, g));
      }
    frames.push(path);
  }
  return frames;
}
function forgedLink(p, centers, color) {
  const normal = V()
    .crossVectors(centers[9].clone().sub(centers[0]), centers[19].clone().sub(centers[0]))
    .normalize();
  const section = (pt, i) => {
    const tangent = centers[(i + 1) % 20]
      .clone()
      .sub(centers[(i + 19) % 20])
      .normalize();
    const r = V().crossVectors(normal, tangent);
    return Array.from({ length: 8 }, (_, j) => {
      const a = (j * pi) / 4;
      return pt
        .clone()
        .addScaledVector(r, 0.016 * Math.cos(a))
        .addScaledVector(normal, 0.016 * Math.sin(a))
        .toArray();
    });
  };
  skin(p, color, [...centers.map(section), section(centers[0], 0)], true);
}
export function salvage(root) {
  const wheel = tyre(root, tyreX, tyreY, tyreZ, 0, 0.572);
  wheel.rotation.set(pi / 2 - tilt, 0, 0.194);
  const barnacles = group(root, tyreX, tyreY, tyreZ);
  barnacles.rotation.x = pi / 2 - tilt;
  const r = rng(5023);
  for (let i = 0; i < 67; i++) {
    const alpha = r(-0.88, 3.78),
      radius = r(0.327, 0.493),
      size = r(0.009, 0.037);
    const a = group(barnacles, radius * Math.cos(alpha), radius * Math.sin(alpha), -0.199);
    cyl(
      a,
      rock(i % 3 ? 0xd7c892 : 0xf9ecd4),
      0,
      0,
      -size * 0.11,
      size,
      size * 1.19,
      size * 0.691,
      7
    ).rotation.x = -pi / 2;
    cyl(a, 0x493a2b, 0, 0, -size * 0.713, size * 0.335, 0.002, size * 0.321, 6).rotation.x = pi / 2;
  }
  const plate = group(root, -5.114, -0.711, 7.835, pi / 2);
  box(plate, patina, 0, 0, 0, 0.31, 0.359, 0.095, 0.014);
  ring(plate, patina, 0, 0, 0.148, 0.106, 0.026, 0, pi / 2, 24, 8);
  for (let s of sides)
    for (let d of sides) {
      cyl(plate, scale, s * 0.109, 0.123 * d, 0.059, 0.023, 0.04, 0.023, 6).rotation.x = pi / 2;
    }
  for (const [i, line] of links().entries())
    forgedLink(root, line, [scale, patina, patina, wear, patina][i % 5]);
  anchor(root);
  const b = tyre(root, 7.686, -2.257, 7.27, 0, 0.53);
  b.rotation.x = 1.071;
}
