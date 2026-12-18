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
  triangle,
  sheet,
  metal,
  cement,
  glass,
  ceiling,
  glow,
  wood,
  paint,
  art,
  label,
  text,
  white,
  iron,
  brass,
  sides,
  rng,
} from './model.js';
import { bucket, stack, mug, lifeRing, chip } from './fittings.js';
import { H } from './quay.js';
import { pothos as plant, lastFerry } from './keepsakes.js';
import { refrigeration, balance, rubberBoot, storeDetails } from './storeroom.js';
import { rainGoods } from './eaves.js';
export { plant };

const zinc = metal(0x9caeab),
  jade = metal(0x3d7372),
  cream = metal(0xf6eed5),
  teak = wood(0x9f6141);
const seal = 0x2e484c;
export function roof(g, w, d, h, rise, c, ridge, tiles = false, drips) {
  const a = Math.atan2(rise, d / 2),
    run = Math.hypot(d / 2, rise);
  for (let s of sides) {
    const half = group(g, 0, h + rise * 0.5, d * 0.25 * s);
    half.rotation.x = s * a;
    box(half, tiles ? metal(c) : paint(c, 56), 0, 0, 0, w, 0.131, run + 0.022, 0.018);
    box(half, wood(0x4e4d40), 0, -0.096, 0, w - 0.041, 0.067, run);
    box(
      half,
      tiles ? wood(0x514538) : cream,
      0,
      -0.087,
      s * (run * 0.5 - 0.018),
      w + 0.056,
      0.147,
      0.113,
      0.013
    );
    for (let u of sides)
      box(
        half,
        tiles ? metal(ridge) : cream,
        u * (w * 0.5 - 0.017),
        -0.015,
        0,
        0.103,
        0.218,
        run + 0.109,
        0.015
      );
    if (tiles) {
      const count = Math.floor(w / 0.18);
      for (let j = 0; j < count; j++) {
        const x = ((j - (count - 1) * 0.5) * w) / count;
        rod(half, metal(j % 5 ? c : ridge), [x, 0.059, -run / 2], [x, 0.059, run / 2], 0.055, 0.059, 8);
      }
      for (let j = 1; j < run / 0.268; j++)
        box(half, metal(ridge), 0, 0.11, s * (run * 0.5 - j * 0.268), w - 0.061, 0.021, 0.024);
    } else {
      rainGoods(g, half, w, d, h, s, run, c, ridge, drips);
    }
  }
  box(g, metal(ridge), 0, h + rise + 0.061, 0, w + 0.17, 0.135, 0.226, 0.021);
  rod(
    g,
    metal(ridge),
    [-w * 0.5 - 0.096, h + rise + 0.11, 0],
    [w * 0.5 + 0.096, h + rise + 0.11, 0],
    0.08,
    0.08,
    12
  );
}
function gables(p, w, d, eave, rise, c) {
  for (let side of sides) {
    const x = side * w * 0.5;
    triangle(p, c, [x, eave, -d * 0.51], [x, eave, d * 0.51], [x, eave + rise, 0]);
    for (let k = 0; k < 4; k++)
      box(p, zinc, x + side * 0.043, eave + 0.192 + 0.093 * k, 0, 0.047, 0.045, 0.77 - 0.058 * k);
    box(p, zinc, x + side * 0.037, eave + 0.543, 0, 0.09, 0.033, 0.97);
  }
}
function wallSign(a, bg, fg, msg, w, h, x, y, z, detail) {
  const m = art(msg, 1184, 156, (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = fg;
    g.lineWidth = 5;
    g.strokeRect(9, 9, W - 18, H - 18);
    g.beginPath();
    g.arc(92, 77, 52, 0, tau);
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = fg;
    g.beginPath();
    g.ellipse(86, 74, 29, 15, -0.18, 0, tau);
    g.fill();
    g.beginPath();
    g.moveTo(112, 74);
    g.lineTo(132, 54);
    g.lineTo(132, 86);
    g.fill();
    g.fillStyle = bg;
    g.fillRect(69, 66, 5, 5);
    text(g, msg, 659, detail ? 62 : 83, detail ? 73 : 97, fg, 952);
    if (detail) text(g, detail, 658, 121, 25, fg, 942);
    const r = rng(14);
    g.fillStyle = '#71554145';
    for (let i = 0; i < 240; i++) g.fillRect(r(5, W - 4), r(4, H - 4), r(1, 9), r(0.7, 2.3));
  });
  box(a, metal(0x6d827a), x, y, z, w + 0.056, h + 0.055, 0.088, 0.011);
  sheet(a, m, x, y, z + 0.046, w, h);
  for (const s of sides)
    for (const k of sides) ball(a, brass, x + s * (w / 2 - 0.055), y + k * (h / 2 - 0.043), z + 0.064, 0.018);
}
function lamp(p, x, y, z, w) {
  box(p, 0x536161, x, y, z, w, 0.095, 0.224, 0.025);
  box(p, glow(0xfff8d5), x, y - 0.066, z, w - 0.158, 0.061, 0.157, 0.026);
  for (let s of sides) rod(p, iron, [x + s * w * 0.34, y, z], [x + s * w * 0.34, y + 0.36, z], 0.008);
}
function chalk() {
  return art('auction', 850, 552, (g, w, h) => {
    const r = rng(367);
    g.fillStyle = '#265452';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5300; i++) {
      g.fillStyle = r.pick(['#fffff00b', '#0d2c2816']);
      g.fillRect(r(0, w), r(0, h), r(0.1, 27), r(0.5, 2));
    }
    text(g, '本日のせり値', 229, 61, 59, '#fcfff1', 402);
    text(g, '7 月  21 日', 691, 52, 41, '#f5ce76');
    g.strokeStyle = '#f2f6d8bf';
    g.lineWidth = 3;
    g.strokeRect(33, 114, 784, 401);
    for (let j = 1; j < 6; j++) {
      g.beginPath();
      g.moveTo(31, 119 + j * 65);
      g.lineTo(816, 118 + j * 65);
      g.stroke();
    }
    for (let x of [304, 578]) g.fillRect(x, 114, 3, 400);
    for (const [i, row] of [
      ['魚 種', '円 / kg', '入 荷'],
      ['真 鯛', '1,860', '18  箱'],
      ['あじ', '540', '32  箱'],
      ['かつお', '920', '16  箱'],
      ['さば', '630', '27  箱'],
      ['するめいか', '1,150', '9  箱'],
    ].entries()) {
      for (let n = 0; n < 3; n++) {
        g.save();
        g.translate(169 + n * 264, 151 + i * 65);
        g.rotate(r(-0.04, 0.04));
        text(g, row[n], 0, 0, i ? 39 : 34, n === 1 || i === 0 ? '#ffdf91' : '#e7f4df', 244, 500);
        g.restore();
      }
    }
  });
}
function iceChest(g, x, z) {
  const a = group(g, x, 0.063, z);
  box(a, 0x455961, 0, 0.105, 0, 1.58, 0.173, 0.773, 0.018);
  box(a, metal(0xc3d8d5), 0, 0.552, 0, 1.67, 0.849, 0.863, 0.045);
  for (let s of sides) {
    box(a, metal(0xf4f7e9), s * 0.41, 0.994, 0, 0.787, 0.102, 0.831, 0.022);

    box(a, zinc, s * 0.41, 1.038, -0.411, 0.211, 0.096, 0.103);
  }
  box(a, zinc, 0, 0.925, 0.439, 1.612, 0.067, 0.013);
  refrigeration(a);
  box(a, seal, 0.421, 0.619, 0.44, 0.321, 0.149, 0.018, 0.007);
  label(a, '-18.2 °C', '#103235', '#a3faae', 0.392, 0.618, 0.456, 0.235, 0.09, 0, 0, true);
  ball(a, glow(0xf97134), 0.545, 0.61, 0.468, 0.015);
  label(a, '氷', null, '#2484a3', -0.47, 0.732, 0.438, 0.262, 0.268);
}
function scales(g, x, z) {
  const a = group(g, x, 0.069, z, 0.286);
  box(a, jade, 0, 0.078, 0, 0.83, 0.155, 0.675, 0.039);
  box(a, iron, 0, 0.164, 0.055, 0.648, 0.093, 0.559, 0.008);
  box(a, zinc, 0, 0.238, 0.051, 0.713, 0.084, 0.606, 0.017);
  box(a, metal(0x36655e), 0, 0.61, -0.302, 0.083, 1.071, 0.09, 0.012);
  cyl(a, jade, 0, 1.092, -0.303, 0.272, 0.173, 0.26, 32).rotation.x = pi / 2;
  const face = art('scale', 256, 256, (g, w, h) => {
    g.translate(128, 128);
    g.fillStyle = '#fff5d7';
    g.beginPath();
    g.arc(0, 0, 126, 0, tau);
    g.fill();
    for (let j = 0; j < 100; j++) {
      g.fillStyle = '#194554';
      g.fillRect(-1, -115, j % 5 ? 2 : 4, j % 5 ? 12 : 21);
      if (j % 10 === 0) text(g, String(j / 2), 0, -73, 17, '#20353c');
      g.rotate(tau / 100);
    }
    text(g, 'kg', 0, 46, 18, '#336567');
  });
  sheet(a, face, 0, 1.092, -0.211, 0.475, 0.475);
  ring(a, zinc, 0, 1.092, -0.216, 0.248, 0.019);
  rod(a, 0xca3824, [0, 1.06, -0.194], [0, 1.284, -0.195], 0.012, 0.006);
  balance(a);
  ball(a, iron, 0, 1.092, -0.179, 0.019);
}
function boots(g, x, y, z) {
  box(g, teak, x, y, z, 0.772, 0.126, 0.07);
  for (let s of sides) {
    const f = group(g, x + s * 0.173, y, z + 0.145, s * 0.22);
    rod(f, zinc, [0, 0, -0.145], [0, 0.004, 0.033], 0.024);
    cyl(f, 0x374953, 0, -0.224, 0, 0.085, 0.427, 0.116, 15);
    cyl(f, 0xf5af37, 0, -0.059, 0, 0.116, 0.066, 0.122, 15);
    ball(f, 0x36434a, 0, -0.429, 0.078, 0.105, 0.104, 0.208);
    box(f, 0xc98c2d, 0, -0.501, 0.073, 0.209, 0.047, 0.386, 0.022);
    rubberBoot(f);
  }
}
// Painted concrete skirting, the wash-down station and a grated drain.
function washDown(a) {
  const sea = cement(0x599891),
    pipe = metal(0x839c94);
  box(a, sea, 0, 0.353, -1.798, 5.558, 0.657, 0.039);
  box(a, pipe, 0, 0.697, -1.79, 5.531, 0.047, 0.066);
  for (let s of sides) {
    box(a, sea, s * 2.776, 0.394, 0, 0.041, 0.569, 3.655);
    box(a, pipe, s * 2.75, 0.695, 0, 0.081, 0.041, 3.633);
    box(a, jade, s * 2.676, 1.843, -1.752, 0.086, 3.392, 0.119);
    for (let i = 0; i < 4; i++) box(a, zinc, s * 2.769, 1.516, (i - 1.5) * 0.923, 0.064, 1.574, 0.039);
  }
  box(a, zinc, -1.252, 2.788, -1.791, 3.02, 0.03, 0.061);
  for (let j = 0; j < 8; j++) box(a, pipe, -2.345 + 0.72 * j, 1.995, -1.809, 0.014, 2.536, 0.021);
  const f = group(a, -2.074, 1.811, -1.609);
  for (const s of sides) {
    box(f, iron, s * 0.245, 0.224, -0.167, 0.136, 0.335, 0.08, 0.012);
    rod(f, pipe, [s * 0.245, 0.231, -0.167], [s * 0.245, 0.23, 0.201], 0.035);
    cyl(f, iron, s * 0.245, 0.257, 0.184, 0.03, 0.097);
  }
  for (let j = 0; j < 5; j++) {
    const m = ring(
      f,
      0x2b777d,
      0,
      -j * 0.013,
      -0.081 + j * 0.048,
      0.363 + 0.008 * Math.cos(j * 2),
      0.0235,
      0,
      0.033,
      38
    );
    m.scale.y *= 0.932;
  }
  path(
    f,
    0x2f8487,
    [
      [0.0, -0.398, 0.111],
      [0.453, -0.374, 0.023],
      [0.54, 0.196, 0.001],
      [0.705, 0.31, 0.042],
      [1.055, 0.19, 0.112],
      [1.12, -0.047, 0.065],
    ],
    0.025,
    25
  );
  rod(f, zinc, [1.112, 0.054, 0.063], [1.152, -0.186, 0.071], 0.033);
  rod(f, brass, [1.145, -0.167, 0.074], [1.17, -0.231, 0.072], 0.037);
  box(f, iron, 1.127, -0.055, -0.071, 0.157, 0.091, 0.275, 0.01);
  box(f, metal(0xed6241), 1.195, -0.086, 0.069, 0.071, 0.116, 0.061, 0.008);
  label(a, '洗 浄 水', '#f6f6d9', '#306875', -1.434, 2.379, -1.759, 0.637, 0.163);
  // Thermometer bolted into the front jamb
  box(a, teak, -2.617, 1.571, -1.716, 0.139, 0.567, 0.046, 0.005);
  box(a, cream, -2.617, 1.571, -1.688, 0.1, 0.504, 0.021);
  for (let j = 0; j < 15; j++)
    box(a, iron, -2.597, 1.395 + 0.027 * j, -1.676, j % 5 ? 0.023 : 0.037, 0.004, 0.003);
  box(a, 0xac452e, -2.628, 1.478, -1.671, 0.013, 0.225, 0.012);
  ball(a, 0xc34436, -2.628, 1.363, -1.672, 0.02);
  const drain = group(a, 0.177, 0.071, -0.843);
  box(drain, 0x30424a, 0, 0, 0, 0.826, 0.008, 0.295);
  for (let j = 0; j < 20; j++) box(drain, metal(0x7e9290), (j - 9.5) * 0.041, 0.006, 0, 0.025, 0.011, 0.284);
  for (let s of sides) box(drain, zinc, 0, 0.008, s * 0.143, 0.826, 0.014, 0.02);
}
function waitingTrim(a) {
  const gray = wood(0x637f76);
  // Limewashed timber on the two blind corners.
  for (let i = 0; i < 24; i++) {
    const x = (i - 11.5) * 0.182;
    box(a, wood(i % 2 ? 0x7d9d8b : 0x8ca290), x, 0.478, -1.832, 0.177, 0.645, 0.039);
  }
  for (let s of sides) {
    box(a, gray, s * 2.158, 1.47, -1.768, 0.067, 2.612, 0.086);
    box(a, wood(0x9a6a4b), s * 2.141, 2.667, 0.031, 0.087, 0.107, 3.773);
    box(a, jade, s * 2.184, 1.458, -0.443, 0.071, 1.406, 0.047);
    box(a, gray, s * 2.17, 0.407, 0.021, 0.036, 0.489, 3.706);
    for (let y of [0.19, 0.748]) box(a, teak, s * 2.131, y, 0.021, 0.099, 0.076, 3.709);
  }
  for (const z of [-1.742, 1.832]) box(a, teak, 0, 2.667, z, 4.21, 0.128, 0.088);
  box(a, teak, 0, 0.818, -1.791, 4.356, 0.061, 0.097, 0.008);
  box(a, jade, 0, 2.694, -0.386, 4.348, 0.128, 0.114);
  for (let s of sides)
    for (let u of sides) ball(a, brass, -0.52 + s * 0.94, 1.908 + u * 0.554, -1.811, 0.016, 0.016, 0.009);
  // Airmail-blue leaflet rack, with several copies missing.
  const f = group(a, -1.843, 1.311, -1.698);
  box(f, teak, 0, 0, 0, 0.452, 0.413, 0.127, 0.012);
  for (let j = 0; j < 3; j++) {
    const leaflet = group(f, (j - 1) * 0.061, 0.094 + j * 0.07, 0.08 - j * 0.021, 0.03);
    leaflet.rotation.z = (j - 1) * -0.12;
    box(leaflet, cream, 0, 0.043, 0, 0.189, 0.382, 0.018);
    sheet(leaflet, poster(), 0, 0.047, 0.011, 0.181, 0.362);
  }
  box(f, wood(0xbf8559), 0, -0.031, 0.114, 0.477, 0.336, 0.04, 0.01);
  label(f, 'ご 案 内', null, '#fff5dc', 0, -0.03, 0.138, 0.35, 0.089);
  const bell = group(a, 1.822, 2.354, -1.731);
  box(bell, iron, 0, 0, -0.048, 0.262, 0.351, 0.067, 0.021);
  ball(bell, metal(0x9d4a3b), 0, 0.018, 0.016, 0.11, 0.113, 0.085, 16);
  cyl(bell, brass, 0, 0.02, 0.092, 0.042, 0.026).rotation.x = pi / 2;
}
function warehouse(root, updates, drips) {
  const a = group(root, -1.395, H, -9.606);
  const wall = metal(0xaac1bc),
    post = metal(0x477674);
  const w = 5.8,
    d = 3.859,
    h = 3.61,
    z = 1.942;
  box(a, cement(0x929e97), 0, 0.033, 0, w, 0.072, d, 0.013);
  box(a, wall, 0, 1.825, -1.878, w, 3.65, 0.116);
  box(a, ceiling(0xa7bbb0), 0, h - 0.06, 0, w, 0.136, d);
  gables(a, w, d, h - 0.046, 1.31, post);
  roof(a, 6.29, 4.29, h, 1.26, 0x337c8d, 0x295867, false, drips);
  for (const s of sides) {
    const f = group(a, s * 2.846, 0, 0);
    box(f, wall, 0, 1.168, 0, 0.116, 2.336, d);
    box(f, wall, 0, 3.295, 0, 0.116, 0.633, d);
    for (let j = 0; j < 6; j++) {
      const t = (j - 2.5) * 0.64;
      sheet(f, glass(0x97d1db, 0.28), 0, 2.65, t, 0.63, 0.689, pi / 2);
      box(f, post, 0, 2.64, t - 0.313, 0.139, 0.73, 0.042);
    }
    for (let t of [2.31, 2.973, 2.571]) box(f, zinc, 0, t, 0, 0.174, t === 2.571 ? 0.039 : 0.071, d);
    for (let j = 0; j < 26; j++) box(f, wall, s * 0.066, 1.171, (j - 12.5) * 0.145, 0.052, 2.3, 0.034);
    box(f, cement(0x8c9c93), 0, 0.214, 0, 0.21, 0.428, d);
    if (s > 0) for (let j = 0; j < 16; j++) box(a, wall, (j - 7.5) * 0.36, 1.792, -1.956, 0.042, 3.554, 0.06);
    for (let v of sides) box(f, post, 0, 1.73, v * 1.896, 0.181, 3.47, 0.164);
    box(a, wall, 2.516 * s, 1.78, z, 0.76, 3.561, 0.139);
    for (let j = -2; j <= 2; j++) box(a, wall, 2.522 * s + 0.145 * j, 1.737, z + 0.08, 0.038, 3.474, 0.045);
    box(a, post, 2.117 * s, 1.636, z + 0.04, 0.137, 3.252, 0.232, 0.016);
    box(a, iron, 2.017 * s, 1.37, z + 0.086, 0.029, 2.741, 0.079);
    box(a, cement(0x859892), 2.49 * s, 0.185, z + 0.092, 0.868, 0.37, 0.128);
  }
  box(a, wall, 0, 3.141, z, w, 0.931, 0.136);
  box(a, post, 0, 2.803, z + 0.015, 4.242, 0.265, 0.311, 0.033);
  for (let j = 0; j < 9; j++) {
    box(a, metal(j % 2 ? 0xa1b9b7 : 0xb2c5c0), 0, 2.679 - j * 0.094, z, 4.113, 0.09, 0.086, 0.011);
    box(a, 0x71898a, 0, 2.637 - j * 0.094, z + 0.038, 4.086, 0.014, 0.019);
  }
  box(a, post, 0, 1.873, z, 4.162, 0.076, 0.129, 0.008);
  path(
    a,
    iron,
    [
      [-0.165, 1.874, z + 0.067],
      [-0.134, 1.788, z + 0.069],
      [0.134, 1.788, z + 0.069],
      [0.165, 1.874, z + 0.067],
    ],
    0.013
  );
  wallSign(
    a,
    '#f5e7c7',
    '#24545a',
    '凪 浦 漁 業 協 同 組 合',
    4.409,
    0.516,
    0,
    3.167,
    z + 0.118,
    'N A G I U R A     •     F I S H E R I E S'
  );
  washDown(a);
  storeDetails(a, updates);
  const board = group(a, 0.457, 1.607, -1.715);
  box(board, teak, 0, 0, 0, 2.036, 1.365, 0.092, 0.021);
  sheet(board, chalk(), 0, 0, 0.049, 1.927, 1.255);
  box(board, teak, 0, -0.65, 0.061, 2.03, 0.067, 0.11);
  for (let j = 0; j < 3; j++)
    box(board, j === 2 ? 0xffdb73 : white, 0.37 + j * 0.12, -0.602, 0.087, 0.074, 0.017, 0.016);
  boots(a, 2.073, 1.975, -1.763);
  iceChest(a, -1.56, -1.216);
  scales(a, 1.327, -0.426);
  stack(a, -2.198, 0.069, -0.143, 5, true, 0.08, 1);
  stack(a, -1.371, 0.069, -0.144, 2, false, 0.042);
  stack(a, -2.119, 0.069, 0.62, 3, false, -0.1, 1);
  stack(a, -1.27, 0.069, 0.622, 2, true, 0.127);
  stack(a, 2.181, 0.069, -0.909, 2, false, 0.04);
  stack(a, 2.168, 0.069, 0.051, 4, true, 0.068, 1);
  stack(a, 1.716, 0.069, 0.835, 2, false, -0.33, 1);
  bucket(a, -0.445, 0.071, -1.154, 0xe46f36);
  lamp(a, -0.907, 3.047, 0.27, 1.41);
  lamp(a, 1.078, 3.047, 0.27, 1.41);
  for (let i = 0; i < 3; i++) {
    box(a, post, 0, 3.348, (i - 1) * 1.308, 5.664, 0.166, 0.117);
    box(a, post, 0, 3.236, (i - 1) * 1.308, 5.699, 0.062, 0.213);
  }
  const r = rng(99);
  for (let i = 0; i < 74; i++) {
    const z = r(0.935, 2.831),
      x = -1.131 + (z - 0.935) * 0.741 + r(-0.673, 0.565);
    if ((x < -0.863 && z < 1.039) || Math.abs(z - 1.928) < 0.053) continue;
    const s = r(0.019, 0.094),
      floor = z < 1.927 ? 0.07 : 0;
    chip(a, x, floor, z, s, r);
    if (i % 4 === 0 && Math.abs(z - 1.928) > 0.112) {
      chip(a, x + s * 0.531, floor, z - 0.066, s * 0.621, r);
      chip(a, x - s * 0.736, floor, z + 0.043, s * 0.432, r);
    }
  }
  lifeRing(a, -2.391, 2.008, 2.154, 0, 0.271, '凪 浦 港', true);
  label(a, '火気厳禁', '#ba4027', '#ffe9bc', -2.391, 1.441, 2.069, 0.489, 0.148);
  box(a, iron, 2.447, 1.65, 2.056, 0.423, 0.652, 0.13, 0.03);
  box(a, metal(0x859a91), 2.447, 1.65, 2.131, 0.375, 0.59, 0.062, 0.01);
  for (let j = 0; j < 5; j++) box(a, seal, 2.447, 1.492 + j * 0.04, 2.164, 0.264, 0.014, 0.026);
  label(a, '⚡', '#eed678', '#52342a', 2.441, 1.808, 2.17, 0.116, 0.116);
  return a;
}
function timetable() {
  return art('schedule', 892, 541, (g, w, h) => {
    g.fillStyle = '#f5eacc';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#246577';
    g.fillRect(0, 0, w, 103);
    text(g, '凪 浦 港　発 着 時 刻 表', w / 2, 55, 50, '#fff7e1', w - 79);
    text(g, '凪 浦　→　水 ノ 島', 244, 152, 33, '#ae442d');
    text(g, '水 ノ 島　→　凪 浦', 651, 152, 33, '#2a5862');
    for (let j = 0; j < 6; j++) {
      g.fillStyle = '#698381';
      g.fillRect(34, 187 + j * 48, 824, 2);
      if (j === 5) break;
      const hour = [6, 8, 11, 14, 17][j];
      text(
        g,
        '第 ' + (j + 1) + ' 便      ' + String(hour).padStart(2, '0') + ' : ' + (j % 2 ? '15' : '00'),
        237,
        211 + j * 48,
        29,
        '#374d52'
      );
      text(
        g,
        '第 ' + (j + 1) + ' 便      ' + String(hour).padStart(2, '0') + ' : ' + (j % 2 ? '55' : '40'),
        647,
        211 + j * 48,
        29,
        '#374d52'
      );
    }
    g.fillStyle = '#57818c';
    g.fillRect(446, 183, 2, 247);
    text(g, '所 要 時 間   2 0 分　　　　大 人  4 8 0 円　　小 人  2 4 0 円', 438, 486, 22, '#6b4834');
  });
}
function poster() {
  return art('mizu-poster', 279, 431, (g, w, h) => {
    g.fillStyle = '#afdfe6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3d1';
    g.beginPath();
    g.arc(195, 137, 53, 0, tau);
    g.fill();
    g.fillStyle = '#1e89a5';
    g.fillRect(0, 227, w, 217);
    g.fillStyle = '#458274';
    g.beginPath();
    g.moveTo(0, 212);
    g.lineTo(86, 181);
    g.lineTo(124, 205);
    g.lineTo(166, 209);
    g.lineTo(218, 248);
    g.lineTo(0, 248);
    g.fill();
    g.fillStyle = '#faf5df';
    g.fillRect(29, 282, 189, 32);
    g.fillRect(63, 231, 98, 55);
    g.fillStyle = '#be4527';
    g.fillRect(43, 312, 157, 7);
    g.fillRect(55, 225, 123, 11);
    g.fillStyle = '#276683';
    for (let j = 0; j < 4; j++) g.fillRect(74 + j * 21, 247, 15, 19);
    text(g, '夏の水ノ島', 140, 58, 37, '#20617a');
    text(g, 'M I Z U N O S H I M A', 140, 387, 17, '#fff5d2');
  });
}
function bench(g, x, z, length, ry = 0) {
  const a = group(g, x, 0, z, ry);
  for (let s of sides) {
    const k = s * length * 0.388;
    for (let j of sides) box(a, seal, k, 0.224, j * 0.216, 0.055, 0.438, 0.05, 0.006);
    box(a, iron, k, 0.418, 0, 0.057, 0.067, 0.626, 0.01);
    box(a, iron, k, 0.674, -0.27, 0.051, 0.629, 0.055).rotation.x = -0.126;
  }
  for (let j = 0; j < 4; j++) {
    box(a, wood(j % 2 ? 0xb87345 : 0xc98a54), 0, 0.484, (j - 1.5) * 0.141, length, 0.065, 0.132, 0.014);
    if (j < 3)
      box(
        a,
        wood(j % 2 ? 0xb87646 : 0xc78656),
        0,
        0.641 + j * 0.139,
        -0.255 - 0.019 * j,
        length,
        0.125,
        0.052,
        0.009
      ).rotation.x = -0.12;
    for (let s of sides) {
      cyl(a, brass, s * length * 0.388, 0.519, (j - 1.5) * 0.141, 0.012, 0.006, 0.01, 8);
      if (j < 3)
        cyl(
          a,
          brass,
          s * length * 0.388,
          0.641 + j * 0.139,
          -0.226 - 0.019 * j,
          0.011,
          0.009,
          0.01,
          8
        ).rotation.x = pi / 2;
    }
  }
}
function radio(a, x, y, z) {
  const f = group(a, x, y, z, -0.092);
  box(f, teak, 0, 0.191, 0, 0.638, 0.364, 0.232, 0.031);
  for (let s of sides)
    for (let d of sides) cyl(f, seal, s * 0.246, -0.001, d * 0.082, 0.023, 0.024, 0.022, 12);
  box(f, 0x2c4248, 0, 0.193, 0.112, 0.583, 0.309, 0.025, 0.012);
  box(f, metal(0xdbbd90), 0, 0.193, 0.128, 0.562, 0.287, 0.009, 0.004);
  for (let j = 0; j < 13; j++) box(f, 0x554338, -0.121, 0.071 + j * 0.02, 0.14, 0.247, 0.011, 0.011);
  box(f, seal, 0.143, 0.248, 0.143, 0.215, 0.111, 0.012);
  for (let j = 0; j < 15; j++)
    box(
      f,
      j === 9 ? 0xff5626 : 0xeadcac,
      0.048 + j * 0.013,
      0.257,
      0.154,
      0.005,
      j === 9 ? 0.082 : j % 3 ? 0.021 : 0.04,
      0.006
    );
  for (let j = 0; j < 2; j++) {
    cyl(f, iron, 0.089 + j * 0.117, 0.118, 0.162, 0.042, 0.041, 0.042).rotation.x = pi / 2;
    cyl(f, brass, 0.089 + j * 0.117, 0.118, 0.188, 0.026, 0.009, 0.023).rotation.x = pi / 2;
  }
  cyl(f, iron, -0.25, 0.382, -0.041, 0.027, 0.043, 0.023, 12);
  rod(f, zinc, [-0.25, 0.396, -0.041], [-0.336, 0.573, -0.031], 0.012, 0.008);
  rod(f, iron, [-0.336, 0.573, -0.031], [-0.422, 0.747, -0.021], 0.007, 0.005);
  ball(f, iron, -0.422, 0.747, -0.021, 0.013);
  path(
    f,
    0x503a28,
    [
      [-0.171, 0.361, 0],
      [-0.154, 0.445, 0],
      [0.145, 0.445, 0],
      [0.174, 0.36, 0],
    ],
    0.016
  );
}
function kettle(a, x, y, z) {
  const f = group(a, x, y, z);
  cyl(f, seal, 0, 0.003, 0, 0.142, 0.008, 0.136, 24);
  cyl(f, iron, 0, 0.031, 0, 0.151, 0.062, 0.148, 24);
  ball(f, metal(0xe6dcbc), 0, 0.181, 0, 0.19, 0.177, 0.181, 24);
  cyl(f, metal(0x308480), 0, 0.338, 0, 0.107, 0.044, 0.08, 20);
  ball(f, seal, 0, 0.378, 0, 0.042, 0.026, 0.042);
  rod(f, cream, [-0.109, 0.15, 0], [-0.267, 0.294, 0], 0.067, 0.04);
  rod(f, iron, [-0.245, 0.271, 0], [-0.271, 0.303, 0], 0.036, 0.039);
  ring(f, iron, 0.154, 0.21, 0, 0.104, 0.021);
  ball(f, glow(0xff6137), 0.013, 0.033, 0.151, 0.015);
}
function waiting(root, updates, drips) {
  const a = group(root, 4.285, H, -9.556);
  const w = 4.59,
    d = 3.982,
    h = 2.91,
    z = 1.987;
  const lime = cement(0xf1e6cd);
  box(a, cement(0xb3b4a4), 0, 0.065, 0, w, 0.134, d, 0.015);
  const f = group(a, 0, 0.133, 0);
  for (let j = 0; j < 19; j++)
    box(f, wood(j % 2 ? 0xc79870 : 0xc49a72), 0, 0.015, (j - 9) * 0.2, 4.478, 0.044, 0.197);
  box(a, lime, 0, 1.445, -1.919, w, h, 0.127);
  box(a, ceiling(0xe7dfcb), 0, h - 0.082, 0, w, 0.132, d);
  gables(a, w, d, h - 0.08, 1.128, lime);
  roof(a, 5.041, 4.459, h, 1.07, 0xcb573a, 0xa44430, false, drips);
  for (const s of sides) {
    const x = s * (w / 2 - 0.047);
    box(a, lime, x, 1.381, -1.197, 0.101, 2.785, 1.478);
    box(a, lime, x, 0.457, 0.741, 0.103, 0.741, 2.489);
    box(a, lime, x, 2.493, 0.741, 0.103, 0.751, 2.489);
    for (let j = 0; j < 3; j++) {
      let d = -0.068 + j * 0.813;
      sheet(a, paint(0xa1d6df + 0x010000 * (j + s * 8), 24, 0.124), x, 1.465, d, 0.819, 1.356, (s * pi) / 2);
      box(a, jade, x, 1.462, d - 0.407, 0.116, 1.382, 0.044);
    }
    for (let k of [-1.831, 1.924]) box(a, jade, x, 1.452, k, 0.181, 2.902, 0.167, 0.011);
    for (let height of [0.187, 0.807, 2.123, 2.575])
      box(a, jade, x, height, 0.031, 0.155, 0.083, 3.891, 0.006);
    for (let i = 0; i < 10; i++)
      box(a, wood(0xa87355), x + s * 0.059, 0.391, (i - 4.5) * 0.378, 0.021, 0.389, 0.36);
  }
  box(a, jade, 0, 2.532, z, w, 0.143, 0.157);
  box(a, lime, 0, 2.762, z, w, 0.326, 0.115);
  box(a, metal(0x839690), 0, 0.177, z, w, 0.107, 0.126);
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 0.87;
    sheet(a, paint(0x92d6e1 + j * 0x010001, 24, j === 3 ? 0.043 : 0.069), x, 1.348, z, 0.861, 2.258);
    box(a, jade, x - 0.431, 1.337, z, 0.058, 2.331, 0.104, 0.007);
    box(a, cream, x, 1.03, z + 0.005, 0.821, 0.033, 0.13);
    box(a, zinc, x, 0.291, z, 0.851, 0.119, 0.077);
  }
  box(a, jade, 1.3, 1.334, z, 0.073, 2.389, 0.118);
  for (let s of sides)
    path(
      a,
      iron,
      [
        [0.615, 1.071, z + s * 0.03],
        [0.615, 1.111, z + s * 0.112],
        [0.615, 1.418, z + s * 0.112],
        [0.615, 1.453, z + s * 0.03],
      ],
      0.014
    );
  label(a, '引', '#f3f2df', '#205d67', 1.172, 1.325, z + 0.02, 0.122, 0.135);
  wallSign(a, '#285f6a', '#fff0ca', '凪 浦 港　待 合 所', 2.294, 0.334, 0, 2.681, z + 0.141);
  sheet(a, timetable(), -0.521, 1.908, -1.817, 1.95, 1.18);
  box(a, teak, -0.521, 1.908, -1.843, 2.01, 1.247, 0.044);
  const ps = sheet(a, poster(), 1.747, 1.637, -1.837, 0.633, 0.946);
  ps.rotation.z = 0.052;
  for (const s of sides) {
    const strip = box(
      a,
      paint(0xd8c79e, 0, 0.716),
      1.747 + s * 0.253 - 0.021,
      2.092 + s * 0.013,
      -1.835,
      0.122,
      0.037,
      0.003
    );
    strip.rotation.z = s * 0.14 + 0.096;
  }
  for (let s of sides) box(a, teak, 0, 0.462 + s * 0.266, -1.813, 4.44, 0.065, 0.052);
  waitingTrim(a);
  const clock = group(a, 0.933, 2.112, -1.758);
  clock.rotation.z = -0.087;
  cyl(clock, 0x85573d, 0, 0, 0, 0.344, 0.112, 0.344, 48).rotation.x = pi / 2;
  const face = art('clock', 400, 400, (g) => {
    g.translate(200, 200);
    g.fillStyle = '#fff5d9';
    g.beginPath();
    g.arc(0, 0, 196, 0, tau);
    g.fill();
    for (let j = 1; j <= 12; j++)
      text(g, String(j), 142 * Math.sin((pi * j) / 6), -142 * Math.cos((pi * j) / 6), 39, '#313d3a');
    for (let j = 0; j < 60; j++) {
      g.fillStyle = '#31474a';
      g.fillRect(-2, -192, j % 5 ? 2 : 6, j % 5 ? 12 : 22);
      g.rotate(pi / 30);
    }
  });
  sheet(clock, face, 0, 0, 0.062, 0.641, 0.641);
  ring(clock, metal(0xb58a53), 0, 0, 0.056, 0.325, 0.008, 0, 0, 56);
  const hours = live(clock, 0, 0, 0.068),
    minutes = live(clock, 0, 0, 0.074);
  rod(hours, seal, [0, -0.032, 0], [0, 0.142, 0], 0.017, 0.012);
  rod(minutes, seal, [0, -0.044, 0], [0, 0.207, 0], 0.014, 0.008);
  const hand = live(clock, 0, 0, 0.081);
  rod(hand, 0xbf3324, [0, -0.056, 0], [0, 0.232, 0], 0.005);
  ball(clock, brass, 0, 0, 0.086, 0.023);
  updates.push((t) => {
    const sec = Math.floor(t) + 5;
    hand.rotation.z = -0.087 - (sec * tau) / 60;
    minutes.rotation.z = -0.087 - ((27 + sec / 60) * tau) / 60;
    hours.rotation.z = -0.087 - ((4 + 27 / 60 + sec / 3600) * tau) / 12;
  });
  const inside = group(f, 0, 0.037, 0);
  bench(inside, -0.664, -1.044, 2.51);
  bench(inside, -0.671, 0.95, 2.532, pi);
  box(inside, teak, 1.36, 0.369, -1.211, 1.391, 0.738, 0.701, 0.022);
  box(inside, wood(0xd79855), 1.36, 0.746, -1.211, 1.461, 0.097, 0.731, 0.021);
  for (let s of sides) {
    box(inside, wood(0xb98151), 1.36 + s * 0.341, 0.37, -0.857, 0.641, 0.573, 0.019);
    rod(inside, iron, [1.36 + s * 0.104, 0.501, -0.836], [1.36 + s * 0.104, 0.501, -0.801], 0.013);
    ball(inside, brass, 1.36 + s * 0.104, 0.501, -0.796, 0.026);
  }
  radio(inside, 1.031, 0.807, -1.22);
  kettle(inside, 1.763, 0.799, -1.297);
  mug(inside, 1.511, 0.798, -1.024, 0.067);
  plant(inside, 1.563, 0, 0.41, 1.247);
  lastFerry(a, inside, updates);
  lamp(a, -0.361, 2.561, -0.283, 1.63);
  // A folded ferry leaflet and a forgotten paperback.
  box(inside, 0x3d7778, -1.213, 0.521, -1.026, 0.248, 0.008, 0.357, 0.003).rotation.y = 0.24;
  box(inside, 0xf0dbb6, -1.213, 0.54, -1.026, 0.234, 0.03, 0.347).rotation.y = 0.24;
  box(inside, 0x3d7778, -1.213, 0.557, -1.026, 0.248, 0.004, 0.355, 0.0014).rotation.y = 0.24;
  sheet(inside, poster(), -1.213, 0.56, -1.026, 0.242, 0.343, 0.24, -pi / 2);
  return a;
}
export function buildings(root, updates, drips) {
  return { store: warehouse(root, updates, drips), hall: waiting(root, updates, drips) };
}
