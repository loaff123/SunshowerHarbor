// Side walls of the cooperative. Panels, fasteners, clips and trays are
// shallow enough to leave a clear centre aisle and a view of the blackboard.
import {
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
  sheet,
  metal,
  glass,
  art,
  wood,
  brass,
  iron,
  sides,
  label,
  text,
  skin,
} from './model.js';

const rim = metal(0x9aaea9),
  trim = metal(0xb6c6c1),
  blue = metal(0x44787b);
function plate(p, x, y, z, w, h, ink = trim) {
  const q = group(p, x, y, z);
  box(q, ink, 0, 0, 0, w, h, 0.019, 0.005);
  for (const s of sides)
    for (const d of sides) {
      const screw = cyl(q, iron, s * (w * 0.5 - 0.019), d * (h * 0.5 - 0.019), 0.012, 0.007, 0.005, 0.007, 7);
      screw.rotation.x = pi / 2;
    }
  return q;
}

export function refrigeration(a) {
  box(a, 0x324951, -0.49, 0.35, 0.434, 0.593, 0.311, 0.015, 0.006);
  for (let s of sides)
    for (let d of sides) {
      cyl(a, iron, s * 0.683, 0.012, d * 0.324, 0.059, 0.024, 0.059, 10);
      cyl(a, rim, -0.489 + s * 0.282, 0.351 + d * 0.137, 0.453, 0.008, 0.007, 0.008, 8).rotation.x = pi / 2;
    }
  for (let j = 0; j < 7; j++) {
    box(a, metal(0xbecfca), -0.49, 0.224 + j * 0.042, 0.451, 0.516, 0.031, 0.031).rotation.x = -0.31;
  }
  for (let s of sides) {
    const handle = group(a, s * 0.41, 1.044, 0.297);
    for (let d of sides) box(handle, iron, d * 0.121, 0.031, 0, 0.035, 0.069, 0.052, 0.006);
    box(handle, rim, 0, 0.066, 0, 0.271, 0.031, 0.047, 0.008);
    box(handle, 0x394752, 0, 0.064, 0.003, 0.171, 0.035, 0.052, 0.007);
  }
  const end = group(a, 0.836, 0.531, -0.042, pi / 2);
  plate(end, 0, 0, 0, 0.609, 0.598, metal(0xb1c7c3));
  for (let j = 0; j < 11; j++) {
    box(end, 0x556869, 0, 0.023 * j - 0.232, 0.011, 0.391, 0.011, 0.01);
    box(end, trim, 0, 0.023 * j - 0.225, 0.016, 0.409, 0.006, 0.013);
  }
  label(end, '冷 凍 庫', '#2b6570', '#f5f4e5', 0, 0.176, 0.013, 0.259, 0.077);
  label(end, '100 V     •     50 / 60 Hz', '#e7ebd9', '#304850', 0, 0.108, 0.013, 0.263, 0.046);
  const latch = group(a, 0.027, 0.919, 0.459);
  box(latch, iron, 0, 0.031, 0, 0.117, 0.141, 0.037, 0.009);
  box(latch, trim, 0, 0.01, 0.034, 0.07, 0.156, 0.029, 0.007);
  cyl(latch, brass, 0, -0.018, 0.052, 0.018, 0.024, 0.016, 14).rotation.x = pi / 2;
  // The rubber thermostat lead dives behind the compressor.
  path(
    a,
    0x374c51,
    [
      [0.57, 0.18, -0.398],
      [0.661, 0.202, -0.513],
      [0.846, 0.515, -0.502],
      [0.945, 0.627, -0.571],
    ],
    0.011,
    14,
    5
  );
}

export function balance(a) {
  box(a, metal(0xabc2bd), 0, 0.284, 0.053, 0.701, 0.011, 0.59, 0.003);
  for (let s of sides) {
    cyl(a, rim, s * 0.24, 0.284, 0.324, 0.007, 0.012, 0.007, 7);
    box(a, rim, s * 0.367, 0.052, 0.338, 0.044, 0.053, 0.036, 0.006);
    cyl(a, brass, s * 0.365, 0.054, 0.36, 0.012, 0.011, 0.012, 8).rotation.x = pi / 2;
    box(a, metal(0x3e6269), s * 0.058, 0.484, -0.303, 0.029, 0.763, 0.045);
  }
  box(a, metal(0x214054), 0, 0.084, 0.337, 0.317, 0.068, 0.009, 0.004);
  label(a, '検 定　 5 0 ㎏', '#334a50', '#ffdb8d', 0, 0.085, 0.344, 0.27, 0.047);
  ring(a, iron, 0, 1.092, -0.195, 0.23, 0.005);
  cyl(a, glass(0xa0dfed, 0.137), 0, 1.092, -0.17, 0.226, 0.005, 0.226, 39).rotation.x = pi / 2;
  const knob = group(a, 0.268, 1.09, -0.299);
  rod(knob, brass, [-0.01, 0, 0], [0.017, 0, 0], 0.012);
  rod(knob, iron, [0.013, 0, 0], [0.04, 0, 0], 0.026, 0.026, 11);
}

export function rubberBoot(f) {
  cyl(f, 0x162c39, 0, -0.009, 0, 0.097, 0.013, 0.093, 20);
  ring(f, 0x253a43, 0, -0.013, 0, 0.107, 0.011, pi / 2, 0, 24);
  path(
    f,
    0x234155,
    [
      [0, -0.035, -0.098],
      [0.013, 0.054, -0.12],
      [-0.007, 0.049, -0.145],
      [0, -0.027, -0.103],
    ],
    0.011,
    13
  );
  for (let i = 0; i < 6; i++) box(f, 0x5d4829, 0, -0.526, -0.078 + i * 0.061, 0.17, 0.017, 0.031, 0.004);
  ring(f, 0x273840, 0, -0.329, 0, 0.094, 0.008, pi / 2, 0, 22);
  box(f, metal(0xb57c34), 0, -0.157, 0.104, 0.079, 0.033, 0.013, 0.006);
}

function extractor(g, updates) {
  const p = group(g, -2.652, 1.754, -0.632, pi / 2);
  box(p, blue, 0, 0, -0.088, 0.677, 0.684, 0.097, 0.011);
  plate(p, 0, 0, -0.045, 0.709, 0.721, blue);
  cyl(p, iron, 0, 0, -0.008, 0.314, 0.079, 0.296, 32).rotation.x = pi / 2;
  cyl(p, 0x213741, 0, 0, 0.032, 0.277, 0.009, 0.277, 36).rotation.x = pi / 2;
  const rotor = live(p, 0, 0, 0.074);
  for (let i = 0; i < 5; i++) {
    const blade = group(rotor);
    blade.rotation.z = (tau * i) / 5;
    skin(blade, metal(0x7c9691), [
      [
        [-0.02, 0.036, 0],
        [0.01, 0.036, 0.006],
        [0.04, 0.031, 0.01],
      ],
      [
        [-0.096, 0.176, -0.016],
        [0.014, 0.189, 0.007],
        [0.082, 0.136, 0.026],
      ],
      [
        [-0.026, 0.257, -0.012],
        [0.042, 0.253, 0.006],
        [0.114, 0.217, 0.014],
      ],
    ]);
  }
  cyl(p, blue, 0, 0, 0.097, 0.057, 0.057, 0.041, 12).rotation.x = pi / 2;
  ring(p, rim, 0, 0, 0.122, 0.284, 0.021, 0, 0, 32);
  for (let j = 1; j < 6; j++) ring(p, rim, 0, 0, 0.131, j * 0.047, 0.004, 0, 0, 28, 4);
  for (let j = 0; j < 10; j++)
    rod(
      p,
      trim,
      [0, 0, 0.137],
      [0.274 * Math.cos((j * tau) / 10), 0.274 * Math.sin((j * tau) / 10), 0.137],
      0.004,
      0.004,
      4
    );
  cyl(p, metal(0x2c616a), 0, 0, 0.142, 0.057, 0.015, 0.052, 18).rotation.x = pi / 2;
  // Rotation is in the wall's plane. Preserve its baked world orientation.
  updates.push((t) => rotor.rotation.set(0, pi / 2, t * 2.47, 'YXZ'));
}

function landingSlips(g) {
  const p = group(g, 2.731, 0, 0, -pi / 2);
  const notes = art('landings', 310, 414, (c, w, h) => {
    c.fillStyle = '#fff2cb';
    c.fillRect(0, 0, w, h);
    text(c, '水 揚 げ 記 録', 155, 49, 34, '#2a6371');
    c.fillStyle = '#718d84';
    for (let i = 0; i < 13; i++) c.fillRect(22, 73 + i * 25, 264, 1);
    for (let i = 0; i < 4; i++) c.fillRect(22 + i * 88, 73, 1, 300);
    for (let i = 0; i < 6; i++) {
      text(
        c,
        ['晴海丸', 'あおい丸', '汐風丸', '小夏', '水ノ島丸', '風音丸'][i],
        66,
        86 + i * 25,
        16,
        '#3f4f64',
        78
      );
      text(c, [7, 9, 14, 8, 17, 4][i] + ' 箱', 161, 86 + i * 25, 16, '#3f4f64');
    }
    c.strokeStyle = '#ac553f';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(249, 332, 21, 0, tau);
    c.stroke();
    text(c, '済', 249, 333, 24, '#b05e49');
  });
  const notice = art('landing-slate', 423, 569, (c, w, h) => {
    c.fillStyle = '#f6f1dc';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#286b72';
    c.fillRect(0, 0, w, 93);
    text(c, '衛 生 管 理', 212, 49, 55, '#fff3da');
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#5da49d', '#bc9a5c', '#448793'][j];
      c.beginPath();
      c.arc(86, 181 + 134 * j, 47, 0, tau);
      c.fill();
      text(c, '0' + (j + 1), 86, 183 + 134 * j, 39, '#fff8dc');
      text(c, ['手を洗う', '水を切る', '冷やす'][j], 251, 163 + 134 * j, 37, '#2c5258', 206);
      c.fillStyle = '#748c83';
      for (let i = 0; i < 3; i++) c.fillRect(158, 201 + 134 * j + 11 * i, 198 - i * i * 12, 3);
    }
  });
  box(p, blue, -1.138, 1.612, -0.032, 0.579, 0.759, 0.058, 0.008);
  sheet(p, notice, -1.138, 1.612, -0.001, 0.541, 0.729);
  for (let s of sides)
    for (let d of sides) ball(p, brass, -1.138 + s * 0.242, 1.612 + d * 0.337, 0.006, 0.012);
  box(p, wood(0x977653), 0.357, 1.886, -0.021, 2.083, 0.142, 0.081, 0.008);
  for (let j = 0; j < 6; j++)
    cyl(p, rim, -0.51 + j * 0.347, 1.902, 0.066, 0.013, 0.125, 0.011, 9).rotation.x = pi / 2;
  for (let j = 0; j < 2; j++) {
    const a = group(p, -0.51 + j * 0.694, 1.639, 0.102);
    a.rotation.z = j ? 0.064 : -0.041;
    box(a, wood(0x997244), 0, 0, 0, 0.336, 0.467, 0.039, 0.014);
    box(a, 0xc0b79c, 0, -0.009, 0.026, 0.317, 0.423, 0.02, 0.004);
    sheet(a, notes, 0, -0.012, 0.038, 0.31, 0.411);
    box(a, rim, 0, 0.172, 0.052, 0.144, 0.054, 0.022, 0.006);
    ring(a, rim, 0, 0.237, 0.009, 0.025, 0.006);
  }
  const flag = group(p, 0.878, 1.893, 0.094);
  path(
    flag,
    0xd99f31,
    [
      [-0.051, -0.066, 0.039],
      [0, 0.017, 0.001],
      [0.04, -0.105, 0.031],
      [0.011, -0.477, 0.051],
    ],
    0.007,
    19
  );
  const whistle = group(flag, 0.011, -0.501, 0.052, 0.45);
  cyl(whistle, brass, 0, 0, 0, 0.02, 0.063);
  box(whistle, brass, 0, -0.02, 0.03, 0.03, 0.019, 0.051);
  // Safety equipment on the inside return of the shutter.
  const extinguisher = group(p, 1.314, 0.071, 0.246);
  cyl(extinguisher, iron, 0, 0.043, 0, 0.136, 0.086, 0.144, 20);
  cyl(extinguisher, metal(0xc9462c), 0, 0.321, 0, 0.117, 0.552, 0.117, 24);
  ball(extinguisher, metal(0xdb5831), 0, 0.599, 0, 0.117, 0.067, 0.117, 20);
  cyl(extinguisher, brass, 0, 0.668, 0, 0.032, 0.091);
  box(extinguisher, iron, 0.047, 0.711, 0, 0.201, 0.024, 0.046, 0.007);
  box(extinguisher, 0xa73221, 0.049, 0.745, 0, 0.191, 0.022, 0.045, 0.008).rotation.z = 0.127;
  path(
    extinguisher,
    iron,
    [
      [-0.017, 0.681, 0],
      [-0.102, 0.749, 0],
      [-0.17, 0.643, 0],
      [-0.146, 0.313, 0],
    ],
    0.014,
    16
  );
  rod(extinguisher, iron, [-0.145, 0.355, 0], [-0.146, 0.217, 0], 0.019, 0.033);
  label(extinguisher, '消火器', '#fff3ca', '#9c3821', 0, 0.371, 0.118, 0.146, 0.089);
  box(p, trim, 1.232, 1.16, -0.025, 0.342, 0.18, 0.069, 0.007);
  label(p, '消火器', '#b13d28', '#fff5dd', 1.232, 1.16, 0.012, 0.304, 0.142);
}
export function storeDetails(a, updates) {
  extractor(a, updates);
  landingSlips(a);
  // Carry the power feed across the ceiling, dropping to the compressor
  // outside the hose's loop. Keep it clear of the wash-down drain.
  path(
    a,
    rim,
    [
      [-0.623, 0.674, -1.784],
      [-0.623, 2.431, -1.784],
      [-0.6, 2.625, -1.785],
      [0.31, 2.641, -1.781],
      [0.43, 2.801, -1.781],
      [0.434, 3.321, -1.781],
      [0.434, 3.411, -1.51],
      [0.434, 3.412, 1.68],
    ],
    0.018,
    43
  );
  plate(a, -0.624, 0.701, -1.773, 0.161, 0.239);
  box(a, iron, -0.627, 0.719, -1.744, 0.083, 0.059, 0.057, 0.013);
  for (let s of sides) {
    box(a, metal(0x7e9493), s * 2.089, 2.349, 1.848, 0.077, 1.063, 0.057);
    const g = group(a, s * 2.126, 1.369, 1.792, pi);
    plate(g, 0, 0, 0, 0.122, 0.307);
    for (let j = 0; j < 3; j++)
      cyl(g, j === 1 ? 0xcb4734 : iron, 0, (j - 1) * 0.079, 0.022, 0.022, 0.03, 0.02, 14).rotation.x = pi / 2;
    box(a, blue, s * 2.331, 2.948, 1.792, 0.056, 1.022, 0.066);
  }
  const chock = group(a, 0.447, 1.026, -1.648);
  box(chock, wood(0xa75a3e), -0.368, 0.01, 0.011, 0.235, 0.064, 0.076, 0.005);
  box(chock, 0x47483e, -0.368, -0.007, 0.011, 0.216, 0.033, 0.081, 0.005);
  for (let j = 0; j < 10; j++) box(chock, 0x745f49, -0.456 + j * 0.02, 0.022, 0.052, 0.012, 0.028, 0.008);
  for (let j = 0; j < 4; j++)
    cyl(
      a,
      rim,
      0.457 + (j % 2 ? 1 : -1) * 0.997,
      1.607 + (j < 2 ? 1 : -1) * 0.64,
      -1.658,
      0.012,
      0.023,
      0.012,
      8
    ).rotation.x = pi / 2;
}
