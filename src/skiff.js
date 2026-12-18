// The open boat has a low centre console, sliding canvas shade and an
// outboard. Its leg and propeller use the same model as the other stern gear.
import {
  pi,
  tau,
  group,
  box,
  cyl,
  rod,
  beam,
  ring,
  ball,
  sheet,
  skin,
  sag,
  path,
  metal,
  wood,
  paint,
  rope,
  art,
  text,
  label,
  brass,
  iron,
  glow,
  sides,
} from './model.js';
import { lifeRing, bucket, fishBox } from './fittings.js';
import { outboardLeg } from './instruments.js';

const enamel = metal(0xfffbed),
  chrome = metal(0xb5c1bf),
  steel = metal(0x748a94);
const shade = metal(0x367e90),
  dark = 0x2b424b;
function awning(p, b) {
  const edge = 0xcf4e23;
  // Curved bows pick up the cloth. The material hangs a little between
  // them, with a turn-under under the cord that runs around the valance.
  const sample = (x, v) => {
    const u = (v - 0.06) / 0.88,
      arch = 1 - x * x;
    const sag = Math.sin(3 * pi * u) ** 2;
    const crease = 0.007 * Math.sin(x * 21 + 2 * v) * sag;
    return [0.902 * x, 1.956 + 0.129 * arch - 0.037 * sag + crease, -0.089 - 1.794 * v];
  };
  const curve = (v) => Array.from({ length: 21 }, (_, j) => sample((j - 10) / 10, v));
  const rows = Array.from({ length: 35 }, (_, j) => curve(j / 34));
  skin(p, paint(b.c, 38), rows);
  for (let s of sides) {
    const ribbon = rows.map((row) => row[s < 0 ? 0 : 20]);
    const hem = ribbon.map(([x, y, z]) => [x, y - 0.047, z]);
    skin(p, edge, [ribbon, hem]);
    path(p, 0xffc473, hem, 0.007, 40, 5);
    for (let z of [-0.197, -1.776]) {
      const x = s * 0.779;
      rod(p, chrome, [x, 0.643, z], [x, 1.971, z], 0.021, 0.017, 12);
      box(p, chrome, x, 0.683, z, 0.081, 0.067, 0.094, 0.011);
      rod(p, steel, [x, 0.663, z], [s * 0.905, 0.663, z], 0.031);
      for (let h of [0.76, 1.536, 1.851]) cyl(p, steel, x, h, z, 0.025, 0.055, 0.025, 8);
      rod(p, chrome, [x, 1.53, z], [x * 0.9, 1.986, z + (z > -0.5 ? -0.526 : 0.526)], 0.013);
      ball(p, brass, x + s * 0.021, 1.534, z, 0.009);
      rod(p, chrome, [x, 1.539, z], [x * 0.65, 2.024, z], 0.013);
    }
  }
  for (let j = 0; j <= 3; j++) {
    const profile = curve(0.06 + (0.88 * j) / 3);
    path(
      p,
      chrome,
      profile.map(([x, y, z]) => [x * 0.979, y - 0.017, z]),
      0.014,
      24
    );
    path(
      p,
      0xe4703c,
      profile.map(([x, y, z]) => [x, y + 0.002, z]),
      0.005,
      22,
      4
    );
    for (let s of sides) {
      const [x, y, z] = profile[s < 0 ? 0 : 20];
      ring(p, brass, x, y - 0.023, z, 0.014, 0.004, 0, pi / 2, 14, 5);
      path(
        p,
        rope(0xe9d9ba),
        [
          [x, y - 0.025, z],
          [x + s * 0.014, y - 0.04, z],
          [x, y - 0.06, z],
          [x * 0.968, y - 0.018, z],
        ],
        0.004,
        8,
        4
      );
    }
  }
  for (let v of [0, 1]) {
    const row = curve(v);
    const hem = row.map(([x, y, z]) => [x, y - 0.051, z]);
    skin(p, edge, [row, hem]);
    path(p, 0xffc574, hem, 0.006, 22);
    path(
      p,
      0xffa965,
      curve(v ? 0.983 : 0.017).map(([x, y, z]) => [x, y + 0.002, z]),
      0.004,
      24
    );
  }
}
function binnacle(p) {
  const g = group(p, 0.177, 0.381, 0.327);
  box(g, steel, 0, 0.028, 0, 0.702, 0.056, 0.409, 0.019);
  box(g, enamel, 0, 0.439, 0, 0.683, 0.821, 0.373, 0.041);
  box(g, shade, 0, 0.873, 0, 0.724, 0.112, 0.424, 0.031);
  box(g, metal(0x255562), 0, 0.868, 0.211, 0.638, 0.057, 0.009, 0.004);
  box(g, chrome, 0, 0.443, 0.188, 0.418, 0.592, 0.023, 0.02);
  box(g, 0xeff4e4, 0, 0.443, 0.198, 0.381, 0.562, 0.013, 0.01);
  for (let j = 0; j < 4; j++) box(g, steel, 0, 0.567 + j * 0.029, 0.207, 0.338, 0.018, 0.015, 0.003);
  box(g, dark, 0, 0.404, 0.207, 0.114, 0.046, 0.016, 0.005);
  box(g, chrome, 0, 0.413, 0.219, 0.106, 0.025, 0.013, 0.004);
  label(g, '小　夏', null, '#23424c', 0, 0.271, 0.209, 0.241, 0.066);
  const screen = group(g, 0, 1.092, 0.153);
  screen.rotation.x = 0.166;
  sheet(screen, paint(0x9bddea, 30, 0.211), 0, 0, 0, 0.644, 0.376);
  for (let s of sides) {
    rod(screen, chrome, [0.319 * s, -0.206, 0], [0.319 * s, 0.169, 0], 0.012);
    box(screen, steel, 0.319 * s, -0.126, 0, 0.032, 0.064, 0.033, 0.004);
    ball(screen, brass, 0.319 * s, -0.126, 0.016, 0.006);
  }
  path(
    screen,
    chrome,
    [
      [-0.319, 0.109, 0],
      [-0.319, 0.161, 0],
      [-0.304, 0.186, 0],
      [0, 0.191, 0],
      [0.304, 0.186, 0],
      [0.319, 0.161, 0],
      [0.319, 0.109, 0],
    ],
    0.013,
    24
  );
  const panel = group(g, 0, 0.671, -0.235, pi);
  panel.rotation.x = 0.23;
  box(panel, dark, 0, 0, 0, 0.616, 0.275, 0.156, 0.017);
  box(panel, 0x637880, 0, 0, 0.084, 0.564, 0.241, 0.018, 0.008);
  // A two-colour tachometer and a small fuel gauge.
  const gauge = art('small-dial', 240, 240, (c) => {
    c.fillStyle = '#234352';
    c.fillRect(0, 0, 240, 240);
    c.translate(120, 120);
    for (let j = 0; j < 25; j++) {
      const rad = (j / 24 - 0.5) * 4.28;
      c.save();
      c.rotate(rad);
      c.fillStyle = j < 21 ? '#eaf7ea' : '#fa6d46';
      c.fillRect(-2, -109, j % 3 ? 4 : 6, j % 3 ? 14 : 24);
      c.restore();
    }
    text(c, 'rpm', 0, 42, 28, '#d8e1d5');
    c.rotate(-1.917);
    c.fillStyle = '#ff9a43';
    c.fillRect(-5, -94, 10, 99);
    c.beginPath();
    c.arc(0, 0, 13, 0, tau);
    c.fill();
  });
  const fuel = art('fuel-dial', 160, 160, (c) => {
    c.fillStyle = '#192d3b';
    c.fillRect(0, 0, 160, 160);
    c.translate(80, 80);
    for (let j = 0; j < 9; j++) {
      c.save();
      c.rotate((j / 8 - 0.5) * 2.53);
      c.fillStyle = j ? '#f8f1da' : '#f06739';
      c.fillRect(-2, -69, 4, j % 2 ? 9 : 16);
      c.restore();
    }
    text(c, 'E', -55, 16, 20, '#fd8963');
    text(c, 'F', 55, 16, 20, '#e7e5da');
    text(c, 'FUEL', 0, 38, 19, '#b8dada');
    c.beginPath();
    c.moveTo(-5, 0);
    c.lineTo(33, -49);
    c.lineTo(4, 4);
    c.fillStyle = '#ff8931';
    c.fill();
    c.beginPath();
    c.arc(0, 0, 9, 0, tau);
    c.fill();
  });
  for (let l = 0; l < 2; l++) {
    const r = l ? 0.048 : 0.076,
      x = l ? 0.146 : 0.002,
      y = l ? 0.055 : 0.029;
    cyl(panel, chrome, x, y, 0.098, r + 0.009, 0.045, r + 0.008, 28).rotation.x = pi / 2;
    cyl(panel, l ? fuel : gauge, x, y, 0.124, r, 0.012, r, 32).rotation.set(pi / 2, pi / 2, 0);
  }
  for (let j = 0; j < 3; j++) {
    const x = -0.223 + 0.055 * j;
    cyl(panel, iron, x, 0.067, 0.1, 0.019, 0.019, 0.016).rotation.x = pi / 2;
    ball(panel, j ? 0xee6435 : glow(0x7cdd8e), x, 0.067, 0.113, 0.011, 0.011, 0.007);
    box(panel, 0x202e39, x, 0.002, 0.102, 0.033, 0.051, 0.02, 0.005);
    box(panel, chrome, x, -0.006, 0.112, 0.021, 0.019, 0.007);
  }
  const helm = group(g, 0.018, 0.478, -0.417, pi);
  helm.rotation.x = 0.417;
  rod(g, dark, [0.018, 0.388, -0.174], [0.018, 0.442, -0.343], 0.074, 0.046, 16);
  rod(g, chrome, [0.018, 0.421, -0.264], [0.018, 0.434, -0.303], 0.059, 0.055, 16);
  rod(helm, chrome, [0, 0, -0.134], [0, 0, 0.072], 0.03);
  ring(helm, 0x263c4a, 0, 0, 0.062, 0.155, 0.018, 0, 0, 36, 9);
  ring(helm, steel, 0, 0, 0.069, 0.148, 0.005);
  for (let j = 0; j < 3; j++) {
    const a = (j * tau) / 3 + 0.209;
    beam(helm, chrome, [0, 0, 0.045], [Math.sin(a) * 0.143, Math.cos(a) * 0.143, 0.062], 0.028, 0.012, 0.004);
  }
  rod(helm, iron, [0, 0, 0.026], [0, 0, 0.083], 0.042, 0.044, 20);
  rod(helm, brass, [0, 0, 0.081], [0, 0, 0.09], 0.029, 0.029, 20);
  const control = group(g, -0.366, 0.514, -0.142);
  box(control, steel, 0, 0, 0, 0.083, 0.166, 0.27, 0.021);
  rod(control, dark, [-0.042, 0.008, 0], [-0.047, 0.242, 0.074], 0.019);
  rod(control, iron, [-0.078, 0.242, 0.074], [0.012, 0.242, 0.074], 0.028);
  ball(control, 0xfc7845, -0.08, 0.242, 0.074, 0.014, 0.018, 0.018);
  for (let x of [-0.301, -0.18]) {
    rod(g, steel, [x, 0.389, -0.169], [x, 0.389, -0.206], 0.033, 0.027, 16);
    rod(g, x < -0.2 ? 0xce3a21 : iron, [x, 0.389, -0.205], [x, 0.389, -0.224], 0.019, 0.023, 12);
    ring(g, x < -0.2 ? 0xe44b34 : brass, x, 0.368, -0.217, 0.017, 0.004, 0, 0, 16, 6);
  }
  path(
    g,
    rope(0xb84326),
    [
      [-0.301, 0.352, -0.217],
      [-0.299, 0.264, -0.246],
      [-0.261, 0.193, -0.211],
      [-0.211, 0.176, -0.23],
      [-0.156, 0.306, -0.189],
      [-0.18, 0.352, -0.217],
    ],
    0.006,
    19,
    5
  );
  const compass = group(g, -0.17, 0.956, -0.011);
  cyl(compass, iron, 0, -0.011, 0, 0.086, 0.039, 0.084, 20);
  ball(compass, metal(0x294e61), 0, 0, 0, 0.067, 0.059, 0.067, 20);
  ring(compass, brass, 0, 0.019, 0, 0.069, 0.006, pi / 2, 0, 22, 6);
  box(compass, 0xd99245, 0, 0.039, -0.056, 0.006, 0.033, 0.006);
}

function motor(p, col) {
  outboardLeg(p);
  box(p, metal(0x294556), 0, 0.321, -2.492, 0.438, 0.762, 0.397, 0.085);
  box(p, enamel, 0, 0.627, -2.526, 0.478, 0.34, 0.446, 0.075);
  box(p, dark, 0, 0.491, -2.548, 0.488, 0.019, 0.406, 0.007);
  box(p, metal(col), 0, 0.599, -2.753, 0.382, 0.053, 0.012);
  box(p, steel, 0, 0.776, -2.635, 0.331, 0.062, 0.143, 0.027);
  box(p, dark, 0, 0.776, -2.687, 0.273, 0.033, 0.051, 0.009);
  for (let s of sides) {
    box(p, iron, s * 0.237, 0.673, -2.561, 0.014, 0.078, 0.177, 0.005);
    for (let j = -1; j <= 1; j++)
      box(p, steel, s * 0.249, 0.674 + j * 0.023, -2.557, 0.021, 0.009, 0.152, 0.004);
    box(p, metal(col), s * 0.238, 0.6, -2.527, 0.008, 0.05, 0.338, 0.004);
    ball(p, brass, s * 0.156, 0.46, -2.697, 0.012);
  }
  label(p, '60', null, '#172f35', 0, 0.704, -2.755, 0.229, 0.138, pi);
  path(
    p,
    iron,
    [
      [0.143, 0.651, -2.413],
      [0.191, 0.786, -2.325],
      [0.191, 0.807, -2.214],
      [0.307, 0.637, -2.108],
      [0.612, 0.481, -2.02],
      [0.713, 0.437, -1.883],
    ],
    0.021,
    18,
    8
  );
  path(
    p,
    steel,
    [
      [-0.15, 0.581, -2.465],
      [-0.219, 0.804, -2.317],
      [-0.323, 0.762, -2.232],
      [-0.516, 0.416, -1.95],
    ],
    0.012,
    17,
    6
  );
}
function gunwales(p) {
  for (let s of sides) {
    rod(p, chrome, [s * 0.906, 0.667, -0.912], [s * 0.906, 1.038, -0.912], 0.013);
    rod(p, chrome, [s * 0.906, 1.02, -0.912], [s * 1.064, 1.02, -0.912], 0.013);
    const g = group(p, s * 1.084, 0.89, -0.889, (s * pi) / 2);
    lifeRing(g, 0, 0, 0, 0, 0.212);
    for (let j of sides) {
      path(
        g,
        rope(0xe1aa61),
        [
          [j * 0.124, 0.089, -0.075],
          [j * 0.095, 0.215, -0.058],
          [j * 0.07, 0.246, 0.012],
          [j * 0.056, 0.211, 0.061],
          [j * 0.05, 0.147, 0.025],
          [j * 0.019, 0.142, -0.07],
        ],
        0.009,
        15,
        6
      );
    }
  }
  // Boat hook held in two clips, inside the starboard coaming.
  for (let z of [-0.564, 0.679]) {
    rod(p, steel, [-0.925, 0.677, z], [-0.8, 0.734, z], 0.012);
    ring(p, chrome, -0.811, 0.735, z, 0.024, 0.006);
  }
  rod(p, wood(0xac6c3c), [-0.811, 0.735, -1.374], [-0.811, 0.735, 1.034], 0.018);
  rod(p, iron, [-0.811, 0.735, -1.369], [-0.811, 0.735, -1.121], 0.022);
  path(
    p,
    chrome,
    [
      [-0.811, 0.735, 0.957],
      [-0.811, 0.735, 1.12],
      [-0.811, 0.765, 1.139],
      [-0.811, 0.797, 1.079],
    ],
    0.015,
    13
  );
}
export function skiff(p, b, updates) {
  // Short boards alongside the console. There is a clear passage to port.
  function plank(x, z, w) {
    box(p, wood(0xc78248), x, 0.621, z, w, 0.076, 0.332, 0.019);
    box(p, wood(0x82523b), x, 0.587, z, w - 0.013, 0.022, 0.318, 0.011);
    for (let s of sides)
      for (let d of sides) {
        const a = x + s * (w * 0.5 - 0.052);
        cyl(p, steel, a, 0.662, z + d * 0.11, 0.012, 0.008, 0.012, 9);
      }
  }
  for (let z of [-1.764, -0.716]) {
    plank(0, z, 1.594);
    for (let s of sides) box(p, 0x918672, s * 0.669, 0.484, z, 0.067, 0.208, 0.242);
  }
  plank(-0.492, 0.323, 0.614);
  for (let x of [-0.695, -0.292]) box(p, 0x918672, x, 0.49, 0.323, 0.068, 0.211, 0.241);
  // Replacement vinyl strip on the bench and a little zipped tackle roll.
  box(p, 0x315e63, 0.197, 0.674, -0.716, 0.639, 0.035, 0.276, 0.017);
  box(p, 0x427f83, 0.197, 0.687, -0.716, 0.625, 0.038, 0.26, 0.019);
  box(p, 0x395f61, -0.488, 0.708, -1.764, 0.357, 0.103, 0.206, 0.044);
  for (let x of [-0.586, -0.391]) box(p, 0xbe8a57, x, 0.744, -1.764, 0.043, 0.031, 0.198, 0.008);
  path(
    p,
    0xe6d7ac,
    [
      [-0.579, 0.761, -1.751],
      [-0.562, 0.788, -1.751],
      [-0.414, 0.789, -1.751],
      [-0.391, 0.759, -1.751],
    ],
    0.009,
    12
  );
  for (let j = 0; j < 6; j++) {
    box(p, 0x9eb8b9, -0.48, 0.383, -0.538 + j * 0.121, 0.357, 0.008, 0.067, 0.004);
    box(p, 0x9eb8b9, 0.371, 0.383, -0.541 + j * 0.121, 0.388, 0.008, 0.071, 0.004);
  }
  awning(p, b);
  binnacle(p);
  gunwales(p);
  motor(p, b.c);
  bucket(p, -0.536, 0.381, 0.825, 0xd44928, 0.83, updates);
  fishBox(p, 0.214, 0.381, -1.199, true, 0, 1);
}
