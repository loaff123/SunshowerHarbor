// Afternoon ferry. These props are part of the set, including the two
// single tickets for the last crossing and the little band emblem on the bag.
import {
  pi,
  tau,
  group,
  live,
  box,
  rod,
  path,
  ring,
  ball,
  cyl,
  sheet,
  skin,
  metal,
  wood,
  paint,
  art,
  text,
  label,
  brass,
  sides,
  iron,
  rng,
  glow,
} from './model.js';

const porcelain = metal(0xf7edd0),
  brushed = metal(0x90a19b);

export function pothos(parent, x, y, z, k = 1) {
  const f = group(parent, x, y, z);
  f.scale.setScalar(k);
  const r = rng(526);
  cyl(f, 0xb66640, 0, 0.146, 0, 0.131, 0.285, 0.178, 24);
  cyl(f, 0xe08c62, 0, 0.264, 0, 0.193, 0.058, 0.197, 24);
  cyl(f, 0x584837, 0, 0.296, 0, 0.174, 0.013, 0.174, 22);
  cyl(f, 0xc67d52, 0, 0.017, 0, 0.187, 0.034, 0.195, 24);
  ring(f, 0x9e573c, 0, 0.037, 0, 0.187, 0.013, pi / 2);
  ring(f, 0xe7a46e, 0, 0.295, 0, 0.189, 0.009, pi / 2);
  for (let i = 0; i < 19; i++) {
    const a = r(0, tau),
      u = r(0.039, 0.161);
    ball(
      f,
      r.pick([0x84694c, 0xc6a37d, 0x3e4034]),
      u * Math.cos(a),
      0.299,
      u * Math.sin(a),
      r(0.008, 0.019),
      0.01,
      0.009,
      6
    );
  }
  // Rounded shoulders, a recessed vein and a turned tip. The folds in the
  // transverse section change direction near the tip of each blade.
  function blade(g, x, y, z, yaw, pitch, size) {
    const leaf = group(g, x, y, z, yaw);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.x = pitch;
    leaf.rotation.z = r(-0.49, 0.49);
    leaf.scale.setScalar(size);
    const rows = [];
    const roll = r(-0.035, 0.035);
    for (let i = 0; i <= 10; i++) {
      const u = i / 10,
        w = [0.043, 0.068, 0.081, 0.086, 0.082, 0.073, 0.061, 0.047, 0.031, 0.015, 0.0004][i];
      const pts = [];
      for (let j = -3; j <= 3; j++) {
        const s = j / 3;
        const arch = 0.031 * Math.sin(pi * u) - 0.046 * u * u + roll * s * u;
        const fold = 0.02 * Math.sin(pi * Math.abs(s) * 0.736) * (1 - u);
        const notch = Math.sin(pi * Math.abs(s) * 0.865) * 0.026 * (1 - u) ** 4;
        pts.push([s * w + roll * u * u, arch + fold - 0.012 * s * s, 0.197 * u - notch]);
      }
      rows.push(pts);
    }
    skin(leaf, paint(r.pick([0x689c40, 0x438948, 0x7ca42c, 0x559535, 0x8eb533]), 25), rows);
    path(
      leaf,
      0xa7c752,
      rows.slice(0, -1).map((row) => [row[3][0], row[3][1] + 0.001, row[3][2]]),
      0.0018,
      12,
      4
    );
  }
  for (let j = 0; j < 11; j++) {
    const g = group(f, 0, 0.303, 0, j * 2.399 + 0.34);
    const trail = j % 4 === 1,
      h = trail ? r(0.18, 0.292) : r(0.321, 0.542),
      d = r(0.148, 0.236);
    const controls = trail
      ? [
          [0, 0, 0.075],
          [0, h * 0.26, 0.163],
          [0, h * 0.32, 0.238],
          [0.033, 0.003, 0.271],
          [0.048, -0.128, 0.257],
          [0.069, -0.209, 0.279],
        ]
      : [
          [0, 0, 0.02],
          [0, 0.36 * h, 0.37 * d],
          [0.018, h * 0.73, 0.64 * d],
          [0, h * 0.945, 0.91 * d],
          [-0.027, h, d],
        ];
    path(g, 0x64903c, controls, 0.0061, 14, 5);
    for (let i = 2; i < controls.length; i++) {
      const direction = (i % 2 ? -1 : 1) * r(0.241, 1.003);
      const v = trail ? r(0.608, 1.274) : i === 4 ? r(-0.674, 0.066) : r(-0.401, 0.626);
      blade(g, ...controls[i], direction, v, r(0.68, 1.13));
    }
  }
}

function bag(parent) {
  const p = group(parent, 0.026, 0.5145, -1.069, -0.223);
  const canvas = 0xe9cd98,
    hem = 0x26828b;
  const rows = [];
  for (let i = 0; i <= 9; i++) {
    const h = i / 9,
      row = [];
    for (let j = 0; j < 32; j++) {
      const a = (tau * j) / 32,
        s = Math.sin(a),
        c = Math.cos(a);
      const x = Math.sign(s) * Math.pow(Math.abs(s), 0.61) * (0.192 + 0.06 * h);
      const z = Math.sign(c) * Math.pow(Math.abs(c), 0.64) * (0.093 - 0.034 * h);
      const welt = Math.sin(a * 11 - h * 1.27) * 0.009 * h;
      row.push([
        x + welt * 0.384,
        h * (0.346 + 0.022 * s * s - 0.013 * c + 0.021 * Math.sin(a * 4)) + 0.002,
        z + welt + 0.009 * Math.sin(2 * pi * h),
      ]);
    }
    rows.push(row);
  }
  skin(p, canvas, rows, true);
  skin(
    p,
    hem,
    rows.slice(0, 3).map((row) => row.map(([x, y, z]) => [x * 1.014, y, 1.029 * z])),
    true
  );
  path(p, 0xc89e68, rows.at(-1), 0.006, 45, 5, true);
  box(p, 0x95794d, 0, 0.032, 0, 0.368, 0.05, 0.15, 0.022);
  for (const s of sides) {
    const point = (x, y, z) => [x, y, s * z];
    const strap = [
      point(-0.104, 0.312, 0.078),
      point(-0.112, 0.394, 0.067),
      point(-0.073, 0.543, 0.038),
      point(0.026, 0.574, 0.034),
      point(0.097, 0.532, 0.042),
      point(0.103, 0.406, 0.063),
      point(0.108, 0.312, 0.078),
    ];
    path(p, hem, strap, 0.014, 26, 7);
    for (const d of sides) {
      box(p, hem, 0.106 * d, 0.305, s * 0.079, 0.031, 0.067, 0.011, 0.004);
      ball(p, brass, 0.106 * d, 0.301, s * 0.086, 0.009);
    }
  }
  const logo = art('band-emblem', 296, 178, (g, w, h) => {
    text(g, '♪', 148, 55, 119, '#b65c41');
    g.strokeStyle = '#326971';
    g.lineWidth = 6;
    for (let j = 0; j < 2; j++) {
      g.beginPath();
      for (let k = 0; k < 261; k++) g.lineTo(18 + k, 96 + j * 13 + 6 * Math.sin(k * 0.068));
      g.stroke();
    }
    text(g, 'N A G I U R A    B R A S S', w / 2, 148, 23, '#355f62');
  });
  const panel = [];
  for (let i = 2; i <= 7; i++) {
    const row = [];
    for (let j = -3; j <= 3; j++) {
      const [u, y, z] = rows[i][(j + 32) % 32];
      row.push([u, y, z + 0.0016]);
    }
    panel.push(row);
  }
  const emblem = skin(p, logo, panel);
  const uv = emblem.geometry.attributes.uv;
  for (let j = 0; j < panel.length; j++)
    for (let i = 0; i < panel[j].length; i++) {
      const row = panel[j];
      uv.setX(j * row.length + i, (row[i][0] - row[0][0]) / (row.at(-1)[0] - row[0][0]));
    }
  const music = group(p, 0.044, 0.27, -0.011, 0.02);
  box(music, 0x424e66, 0, 0.035, 0, 0.266, 0.235, 0.024, 0.007).rotation.z = -0.071;
  box(music, 0xfff3d4, 0, 0.057, 0, 0.258, 0.203, 0.017).rotation.z = -0.071;
  ring(p, brass, 0.211, 0.324, 0.052, 0.027, 0.0046);
  path(
    p,
    0xab4841,
    [
      [0.232, 0.329, 0.064],
      [0.252, 0.303, 0.066],
      [0.262, 0.225, 0.068],
    ],
    0.0036
  );
  ball(p, metal(0xec9943), 0.262, 0.205, 0.067, 0.021, 0.023, 0.02, 12);
}
function tickets(parent) {
  for (let i = 0; i < 2; i++) {
    const material = art('ferry-tickets-' + i, 498, 245, (g, w, h) => {
      g.fillStyle = '#f1dcb1';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#9c5748';
      g.fillRect(0, 0, w, 59);
      text(g, '乗 船 券 　　 凪 浦 港', w / 2, 30, 34, '#fffbdc');
      text(g, '凪 浦  →  水 ノ 島', w / 2, 104, 44, '#385355');
      text(g, '7/21　　17:00　　　480 円', w / 2, 163, 29, '#93483c');
      text(g, '一 人 一 回 限 り 有 効    ◇    No. 0 6 4 ' + (5 + i), w / 2, 215, 18, '#566769');
    });
    sheet(
      parent,
      material,
      -1.013 + i * 0.037,
      0.5175 + i * 0.00072,
      -0.964 + i * 0.04,
      0.137,
      0.072,
      -0.44 + i * 0.359,
      -pi / 2
    );
  }
}
function counter(a, inside) {
  for (let s of sides) {
    const x = 1.36 + s * 0.341;
    box(inside, wood(0x9d6246), x, 0.358, -0.845, 0.586, 0.501, 0.014, 0.006);
    box(inside, wood(0xd99862), x, 0.36, -0.834, 0.542, 0.453, 0.017, 0.006);
    for (let h of [0.155, 0.571]) {
      box(inside, brushed, x + s * 0.294, h, -0.833, 0.054, 0.036, 0.012);
      cyl(inside, iron, x + s * 0.311, h, -0.823, 0.008, 0.048, 0.008, 8);
    }
  }
  const cloth = art('linen-checks', 384, 412, (g, w, h) => {
    g.fillStyle = '#fbeed3';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(49,133,147,.46)';
    for (let i = 0; i < 19; i++) {
      g.fillRect(5 + i * 24, 0, 11, h);
      g.fillRect(0, 5 + i * 24, w, 11);
    }
    g.fillStyle = '#c07055';
    g.fillRect(0, h - 24, w, 4);
    g.fillRect(0, h - 11, w, 2);
  });
  const clothRows = [
    [0.692, -0.829],
    [0.775, -0.829],
    [0.794, -0.841],
    [0.798, -0.868],
    [0.798, -1.042],
    [0.798, -1.214],
    [0.798, -1.388],
    [0.798, -1.534],
  ];
  skin(
    inside,
    cloth,
    clothRows.map(([y, z]) => [
      [1.384, y, z],
      [2.011, y, z],
    ])
  );
  for (let j = 0; j < 29; j++) {
    const x = 1.397 + 0.0214 * j;
    rod(
      inside,
      0xe1d8b7,
      [x, 0.693, -0.829],
      [x + 0.003, 0.664 + 0.008 * Math.sin(j * 1.625), -0.827],
      0.0025
    );
  }
  // Earthed socket, cloth-covered lead and a switched circuit below the gong.
  const side = group(a, 2.185, 1.521, -1.267, -pi / 2);
  box(side, 0x627268, 0, 0, 0, 0.176, 0.238, 0.022, 0.014);
  box(side, porcelain, 0, 0, 0.018, 0.151, 0.211, 0.031, 0.008);
  for (let s of sides) {
    box(side, 0x384e4c, 0.027 * s, 0.047, 0.036, 0.009, 0.037, 0.004);
    cyl(side, brass, 0.051 * s, -0.082, 0.036, 0.006, 0.004, 0.006, 8).rotation.x = pi / 2;
  }
  box(side, iron, 0, -0.036, 0.053, 0.081, 0.064, 0.081, 0.009);
  path(
    a,
    0x59473d,
    [
      [2.096, 1.484, -1.269],
      [2.032, 1.422, -1.259],
      [1.996, 1.09, -1.489],
      [1.938, 0.981, -1.497],
      [1.742, 0.971, -1.419],
    ],
    0.009,
    22
  );
  const switchbox = group(a, 2.176, 1.622, -0.728, -pi / 2);
  box(switchbox, brushed, 0, 0, 0, 0.161, 0.269, 0.032, 0.016);
  box(switchbox, porcelain, 0, 0, 0.018, 0.132, 0.227, 0.029, 0.009);
  box(switchbox, 0x596b63, 0, 0.022, 0.036, 0.081, 0.118, 0.017, 0.003);
  box(switchbox, 0xded9bf, 0, 0.022, 0.049, 0.067, 0.097, 0.023, 0.011).rotation.x = 0.219;
  label(switchbox, '灯', '#fcf5da', '#3f594b', 0, -0.065, 0.04, 0.047, 0.036);
  path(
    a,
    brushed,
    [
      [2.184, 1.751, -0.728],
      [2.184, 2.461, -0.728],
      [2.139, 2.568, -0.791],
      [2.126, 2.576, -1.639],
      [2.073, 2.568, -1.792],
      [1.827, 2.563, -1.798],
      [1.82, 2.501, -1.798],
    ],
    0.012,
    33
  );
  for (let y of [1.889, 2.333]) box(a, iron, 2.177, y, -0.728, 0.031, 0.025, 0.057, 0.006);
  // Small dial of the battery radio, with the marked local frequency.
  const plate = group(inside, 1.031, 0.807, -1.22, -0.092);
  const frequency = art(
    'fm-band',
    484,
    158,
    (g, w, h) => {
      g.fillStyle = '#1a3840';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i <= 70; i++) {
        g.fillStyle = '#e4ddad';
        g.fillRect(18 + i * 6.4, 70, 2, i % 5 ? 13 : 31);
      }
      for (let i = 0; i <= 7; i++) text(g, String(76 + i * 2), 23 + 62 * i, 42, 27, '#fae7b6');
      g.fillStyle = '#f86d37';
      g.fillRect(302, 7, 6, 143);
      text(g, 'FM    •    MHz', 122, 128, 28, '#fff5ba');
    },
    true
  );
  sheet(plate, frequency, 0.143, 0.248, 0.157, 0.218, 0.1);
  box(plate, 0xc9ac79, -0.128, 0.159, 0.151, 0.143, 0.043, 0.019, 0.006);
  label(plate, '汐 風', null, '#473527', -0.128, 0.159, 0.162, 0.106, 0.036);
  for (let j = 0; j < 2; j++) {
    const x = 0.089 + j * 0.117;
    const m = box(plate, 0x674132, x, 0.129, 0.196, 0.006, 0.019, 0.005);
    m.rotation.z = j ? 0.522 : -0.237;
    ball(plate, iron, -0.243 + j * 0.48, 0.321, 0.138, 0.006, 0.006, 0.006, 8);
  }
  ball(plate, glow(0xff9731), 0.011, 0.252, 0.143, 0.009, 0.009, 0.006, 8);
}

// Thin, fading ribbons above the enamel cup. These are viewable from both
// sides of the counter and are evaluated using the same clock as the weather.
function tea(parent, updates) {
  const u = live(parent, 1.511, 0.909, -1.024);
  for (let i = 0; i < 2; i++) {
    const rows = [];
    for (let j = 0; j < 15; j++) {
      const f = j / 14,
        x = 0.019 * Math.sin(f * 7.33 + 1.56 * i) + 0.009 * i;
      const w = 0.012 + 0.022 * f;
      rows.push([
        [x - w, f * 0.216, 0.019 * i],
        [x + w, f * 0.216, 0.019 * i],
      ]);
    }
    skin(u, paint(0xfffde7, 26, 0.281), rows);
  }
  updates.push((t) => {
    u.rotation.y = 0.296 * Math.sin(t * 0.558) - 0.223;
  });
}
export function lastFerry(a, inside, updates) {
  bag(inside);
  tickets(inside);
  counter(a, inside);
  tea(inside, updates);
}
