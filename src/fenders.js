// Hull fittings move in the ship's frame. The shore-facing tyre has a second
// transform, so only the hanging portion of its straps should follow it.
import {
  T,
  V,
  pi,
  group,
  live,
  box,
  cyl,
  ball,
  path,
  ring,
  rope,
  metal,
  iron,
  brass,
  sides,
  smooth,
} from './model.js';
import { tyre } from './fittings.js';

const steel = metal(0x829697),
  line = rope(0xb47a40);
function eye(f, d, r, cord) {
  const a = group(f, d * 0.055, 0.0, 0);
  const h = Math.sqrt(r * r - 0.055 ** 2);
  const sleeve = group(a, 0, h, 0);
  sleeve.rotation.z = -Math.atan2(d * 0.055, h);
  cyl(sleeve, steel, 0, 0, 0, 0.026, 0.012, 0.025, 16);
  cyl(sleeve, iron, 0, 0.006, 0, 0.018, 0.003, 0.018, 13);
  // The stopper knot is visible inside the tyre.
  path(
    a,
    cord,
    [
      [0, (0.116 * r) / 0.223, 0],
      [0, 0.086, 0],
      [d * 0.007, 0.069, 0.019],
      [d * 0.015, 0.083, 0.01],
      [0, 0.087, -0.011],
      [-d * 0.013, 0.072, 0.003],
      [d * 0.001, 0.06, 0.022],
      [d * 0.016, 0.046, 0.027],
    ],
    0.011,
    23,
    7
  );
  ball(a, cord, d * 0.016, 0.046, 0.027, 0.011);
  return h;
}

function flex(lines, tyre) {
  // During batching both ropes become one mesh in the gunwale frame.
  const relative = new T.Matrix4(),
    inv = lines.matrix.clone(),
    v = V(),
    q = V();
  let rest = null,
    weights = null;
  return () => {
    const attr = lines.children[0].geometry.attributes.position;
    if (!rest) {
      lines.updateMatrix();
      inv.copy(lines.matrix).invert();
      rest = attr.clone();
      weights = new Float32Array(attr.count);
      for (let j = 0; j < attr.count; j++) {
        weights[j] = smooth(-0.085, -0.022, rest.getZ(j)) * smooth(0.37, 0.247, rest.getY(j));
      }
    }
    tyre.updateMatrix();
    relative.multiplyMatrices(inv, tyre.matrix);
    for (let j = 0; j < attr.count; j++)
      if (weights[j] > 0) {
        v.fromBufferAttribute(rest, j);
        v.lerp(q.copy(v).applyMatrix4(relative), weights[j]);
        attr.setXYZ(j, v.x, v.y, v.z);
      }
    attr.needsUpdate = true;
  };
}

export function fender(p, updates, side, z, mobile) {
  const radius = mobile ? 0.234 : 0.223;
  const out = mobile ? 1.095 : z < 0 ? 1.068 : 1.079;
  const x = side * out;
  const make = mobile ? live : group;
  const f = make(p, x, 0.341, z, (side * pi) / 2);
  const fixed = group(p, x, 0.341, z, (side * pi) / 2);
  const lines = make(p, x, 0.341, z, (side * pi) / 2);
  tyre(f, 0, 0, 0, 0, radius);
  // Twin inboard plates, with the standing part over the rounded gunwale.
  const inside = 0.833 - out;
  for (const d of sides) {
    const h = eye(f, d, radius, line);
    const hanger = group(fixed, d * 0.063, 0.234, inside);
    box(hanger, steel, 0, 0, 0.025, 0.086, 0.138, 0.059, 0.011);
    for (let s of sides) ball(hanger, brass, 0, s * 0.05, -0.006, 0.009, 0.009, 0.004, 9);
    box(hanger, iron, 0, -0.001, -0.016, 0.051, 0.047, 0.024, 0.007);
    ring(hanger, steel, 0, 0, -0.026, 0.025, 0.007, 0, pi / 2, 15, 6);
    path(
      lines,
      line,
      [
        [d * 0.055, h - 0.012, 0],
        [d * 0.056, 0.287, 0.012],
        [d * 0.059, 0.361, -0.008],
        [d * 0.061, 0.385, 1.006 - out],
        [d * 0.061, 0.384, 0.893 - out],
        [d * 0.063, 0.351, 0.821 - out],
        [d * 0.063, 0.266, inside - 0.048],
        [d * 0.063, 0.226, inside - 0.039],
        [d * 0.063, 0.216, inside - 0.017],
      ],
      0.014,
      33,
      8
    );
  }
  if (!mobile) return;
  f.name = 'Port fender';
  const follow = flex(lines, f),
    centre = V();
  updates.push((t) => {
    // Support distance of the tyre's rounded profile along the wall normal.
    // The radius and sidewall both contribute as the vessel lists or yaws.
    p.updateWorldMatrix(true, false);
    const m = p.matrixWorld,
      e = m.elements;
    const axial = Math.abs(e[0]),
      radial = Math.hypot(e[4], e[8]);
    const xx = -out - 0.026 * Math.cos(t * 1.43),
      zz = z + 0.021 * Math.cos(t * 1.514);
    centre.set(xx, 0.341, zz).applyMatrix4(m);
    function support(k) {
      return (
        (radius / 0.212) *
        Math.max(
          0.174 * radial + 0.084 * axial * k,
          0.178 * radial + 0.081 * axial * k,
          0.205 * radial + 0.064 * axial * k,
          0.213 * radial + 0.05 * axial * k
        )
      );
    }
    const push = Math.max(0, -5.0365 - centre.x + support(1));
    const compression = 1 - Math.min(0.247, push * 3.52);
    f.scale.z = compression;
    f.position.x = xx + Math.max(0, -5.0365 - centre.x + support(compression)) / axial;
    f.position.z = zz;
    f.rotation.x = 0.066 * Math.sin(t * 1.939) + push * 0.69;
    follow();
  });
}

export function wallFender(root, x, z, angle) {
  const frame = group(root, x, 0.534, z, angle),
    f = group(frame, 0, 0, 0.128);
  const cord = rope(0x996339);
  tyre(f, 0, 0, 0, 0, 0.28);
  for (let d of sides) {
    const h = eye(f, d, 0.28, cord);
    const plate = group(frame, d * 0.131, 0.621, 0);
    box(plate, steel, 0, 0, 0.019, 0.103, 0.145, 0.062, 0.006);
    for (let s of sides) ball(plate, iron, 0, s * 0.054, 0.054, 0.012, 0.012, 0.009);
    ring(plate, iron, 0, 0, 0.066, 0.037, 0.012, 0, pi / 2);
    path(
      f,
      cord,
      [
        [d * 0.055, h - 0.011, 0],
        [d * 0.068, 0.378, 0],
        [d * 0.105, 0.529, -0.016],
        [d * 0.128, 0.601, -0.025],
        [d * 0.132, 0.635, -0.067],
        [d * 0.133, 0.585, -0.076],
        [d * 0.123, 0.553, -0.051],
        [d * 0.111, 0.541, -0.032],
      ],
      0.018,
      26,
      8
    );
  }
}
