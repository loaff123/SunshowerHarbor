// The tips of the sea stars and the rims of the empty valves conform to
// the same sand height used by the brass anchor and the old tyres.
import { group, ball, skin, paint, pi, tau, rng } from './model.js';
import { seabedHeight as sand, starBeds, scallops } from './sand.js';

function shorePoint(x, z, k, yaw) {
  const c = Math.cos(yaw) * k,
    s = Math.sin(yaw) * k,
    y = sand(x, z);
  return (dx, h, dz) => [dx, h + (sand(x + dx * c + dz * s, z - dx * s + dz * c) - y) / k, dz];
}
function seaStar(p, x, z, k, angle, color) {
  const a = group(p, x, sand(x, z), z, angle);
  a.scale.setScalar(k);
  const point = shorePoint(x, z, k, angle);
  const width = 24;
  const sample = (arm, t, r) => {
    const f = arm * 1.79 + angle * 3.4;
    const swell = Math.sqrt(t * t + 0.006) - 0.07746;
    const lobe = Math.pow(1 - swell * 1.073, 2.258);
    const reach = 0.098 + (0.137 + 0.014 * Math.sin(f)) * lobe;
    const bend = (0.113 * Math.sin(f * 1.74) + 0.034) * r * r * lobe;
    const theta = ((arm + 0.5 * t) * tau) / 5 + bend;
    const u = reach * r;
    const h =
      0.009 +
      0.021 * (1 - r * r) +
      (0.059 - 0.036 * lobe * r) * Math.pow(Math.max(0, 1 - r * r), 0.517) +
      0.008 * lobe * Math.sin(r * pi);
    return point(Math.sin(theta) * u, h, Math.cos(theta) * u);
  };
  const rows = [];
  for (let j = 0; j <= 14; j++) {
    const r = Math.sin((j / 14) * pi * 0.5);
    const arc = [];
    for (let i = 0; i < 5; i++)
      for (let n = -width / 2; n < width / 2; n++) arc.push(sample(i, (n * 2) / width, r));
    rows.push(arc);
  }
  rows.push(rows.at(-1).map(([x, y, z]) => [x * 0.977, y - 0.018, z * 0.977]));
  skin(a, paint(color, 66), rows, true);
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 6; i++) {
      const r = 0.242 + 0.126 * i,
        size = 0.014 - 0.00128 * i;
      const [u, h, w] = sample(j, 0, r);
      ball(a, 0xffca72, u, h - 0.002, w, size, size * 0.81, size, 9);
      for (let side of [-1, 1]) {
        const t = side * (0.415 - r * 0.285);
        const [x, y, z] = sample(j, t, r + 0.031);
        ball(a, 0xffac55, x, y - 0.001, z, size * 0.605, size * 0.489, size * 0.605, 7);
      }
    }
  }
  ball(a, 0xf59138, 0, 0.086, 0, 0.021, 0.009, 0.021, 11);
}
function scallop(p, x, z, k, angle, ink) {
  const a = group(p, x, sand(x, z), z, angle);
  a.scale.setScalar(k);
  const point = shorePoint(x, z, k, angle);
  const rows = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const row = [];
    for (let j = 0; j <= 80; j++) {
      const s = j / 40 - 1,
        alpha = s * 1.209,
        ray = 0.5 + 0.5 * Math.cos(16 * s * pi);
      const length = (0.183 - 0.076 * s * s) * t + 0.004 * t * t * ray;
      const localX = Math.sin(alpha) * length,
        localZ = Math.cos(alpha) * length - 0.073;
      const dome = Math.sin(t * pi) * (0.046 - 0.037 * s * s);
      const y = dome + 0.01 + 0.007 * Math.sqrt(t) * ray - 0.008 * Math.pow(s, 8);
      row.push(point(localX, y, localZ));
    }
    rows.push(row);
  }
  rows.push(rows.at(-1).map(([x, y, z]) => [x * 0.985, y - 0.009, z * 0.981]));
  rows.push(rows.at(-1).map(([x, y, z]) => [x * 0.946, y - 0.012, z * 0.948]));
  skin(a, paint(ink, 67), rows);
  for (let d of [-1, 1]) {
    const strip = rows.map((row) => row[d === 1 ? 80 : 0]);
    skin(a, ink, [strip, strip.map(([x, y, z]) => [x * 0.96, y - 0.021, z])]);
  }
  // Thin, striated ears flare out on either side of the straight hinge.
  for (const d of [-1, 1]) {
    const flange = [];
    for (let j = 0; j <= 9; j++) {
      const u = j / 9,
        reach = d === 1 ? 0.061 : 0.047;
      const h = 0.011 + 0.002 * (j % 2) - 0.004 * u;
      flange.push([
        point(reach * u, -0.006, -0.081),
        point(reach * u, h, -0.0765),
        point(reach * u * 0.961, h - 0.001, -0.064 + 0.015 * u),
        point(reach * u * 0.751, -0.004, -0.041 + 0.02 * u),
      ]);
    }
    skin(a, paint(ink, 67), flange);
  }
  ball(a, ink, 0, 0.006, -0.069, 0.016, 0.008, 0.012, 12);
}

export function littoral(bed) {
  const r = rng(4700);
  for (let [x, z, s] of starBeds)
    seaStar(bed, x, z, s, r(-2, 2), r.pick([0xe8662d, 0xed6634, 0xf17840, 0xe9562c]));
  for (let [x, z, s] of scallops)
    scallop(bed, x, z, s, r(-pi, pi), r.pick([0xffe6c3, 0xffcec4, 0xf6b39c, 0xe5c088]));
}
