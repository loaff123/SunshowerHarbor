// Summer in the tatami room. The fan head turns at the base of its neck.
// The air reaching the loose corner of the bulletin lags the oscillation.
import {
  pi,
  tau,
  group,
  live,
  box,
  ball,
  cyl,
  rod,
  path,
  ring,
  skin,
  revolve,
  sheet,
  art,
  text,
  wood,
  metal,
  iron,
  brass,
  sides,
  smooth,
} from './model.js';

const celadon = metal(0x528887),
  rim = metal(0xffebc7),
  nickel = metal(0xacc5c0);
const swing = (t) => -1.06 + 0.438 * Math.sin(0.691 * t + 0.45);
function appliance(g, updates) {
  const stand = group(g, 0.983, 0.285, -0.229, -1.062);
  cyl(stand, iron, 0, 0.009, 0, 0.149, 0.018, 0.15, 32);
  revolve(
    stand,
    celadon,
    0,
    0,
    0,
    [
      [0.152, 0.013],
      [0.16, 0.017],
      [0.159, 0.033],
      [0.14, 0.049],
      [0.069, 0.054],
      [0.05, 0.067],
      [0, 0.067],
    ],
    32
  );
  ring(stand, rim, 0, 0.033, 0, 0.156, 0.003, pi / 2);
  cyl(stand, rim, 0, 0.181, 0, 0.034, 0.246, 0.027);
  cyl(stand, celadon, 0, 0.275, 0, 0.034, 0.034, 0.033);
  cyl(stand, nickel, 0, 0.339, 0, 0.021, 0.093, 0.022);
  box(stand, iron, 0, 0.052, 0.092, 0.107, 0.016, 0.048, 0.005);
  for (let i = 0; i < 4; i++)
    box(
      stand,
      [0xcb6239, 0xf5ebda, 0xb5d4c4, 0x7aaf9a][i],
      0.024 * (i - 1.5),
      i === 1 ? 0.059 : 0.065,
      0.091,
      0.021,
      0.02,
      0.029,
      0.003
    );
  const neck = live(stand, 0, 0.473, 0);
  const head = live(neck);
  head.rotation.order = 'YXZ';
  box(head, celadon, 0, -0.081, -0.014, 0.076, 0.079, 0.074, 0.008);
  cyl(head, celadon, 0, 0.0, -0.048, 0.082, 0.176, 0.085, 26).rotation.x = pi / 2;
  cyl(head, nickel, 0, 0.0, -0.139, 0.075, 0.008, 0.075, 26).rotation.x = pi / 2;
  for (let j = 1; j < 4; j++) ring(head, iron, 0, 0, -0.143, 0.015 * j, 0.0025);
  path(
    head,
    celadon,
    [
      [-0.051, 0.06, -0.073],
      [-0.049, 0.095, -0.073],
      [0.043, 0.095, -0.073],
      [0.048, 0.059, -0.073],
    ],
    0.007,
    15,
    7
  );
  cyl(head, rim, 0, 0.086, -0.112, 0.012, 0.046, 0.013);
  cyl(head, rim, 0, 0.111, -0.112, 0.019, 0.012, 0.019);
  const center = group(head, 0, 0, 0.091);
  const motor = live(center);
  for (let j = 0; j < 4; j++) {
    const blade = group(motor);
    blade.rotation.z = (tau * j) / 4;
    const rows = Array.from({ length: 12 }, (_, i) => {
      const t = i / 11;
      return Array.from({ length: 5 }, (_, k) => {
        const u = (k - 2) * 0.5,
          r = 0.017 + 0.166 * t;
        const c = 0.12 + 0.44 * t + 0.387 * u * (1 - 0.22 * t) * Math.sqrt(1 - t ** 9);
        return [r * Math.sin(c), r * Math.cos(c), -0.0141 * u * t + 0.0032 * t * t];
      });
    });
    skin(blade, metal(0x418e99), rows);
    skin(blade, nickel, [rows[9], rows[10]]).position.z = 0.001;
  }
  cyl(motor, celadon, 0, 0, 0.006, 0.047, 0.041, 0.044, 20).rotation.x = pi / 2;
  cyl(head, nickel, 0, 0, 0.06, 0.012, 0.08).rotation.x = pi / 2;
  ring(center, celadon, 0, 0, 0, 0.204, 0.006, 0, 0, 44);
  for (const s of sides) {
    for (const [r, d] of [
      [0.201, 0.015],
      [0.171, 0.034],
      [0.127, 0.043],
      [0.084, 0.048],
      [0.047, 0.051],
    ]) {
      ring(center, rim, 0, 0, d * s, r, r === 0.201 ? 0.004 : 0.0022, 0, 0, 40, 5);
    }
    for (let i = 0; i < 26; i++) {
      const x = Math.sin((i * tau) / 26),
        y = Math.cos((i * tau) / 26);
      path(
        center,
        rim,
        [
          [0.041 * x, 0.041 * y, 0.051 * s],
          [0.129 * x, 0.129 * y, 0.043 * s],
          [0.177 * x, 0.177 * y, 0.033 * s],
          [0.2 * x, 0.2 * y, 0.017 * s],
          [0.203 * x, 0.203 * y, 0],
        ],
        0.0021,
        8,
        4
      );
    }
  }
  cyl(center, celadon, 0, 0, 0.05, 0.046, 0.019, 0.045, 22).rotation.x = pi / 2;
  ring(center, rim, 0, 0, 0.059, 0.041, 0.002);
  const badge = art('Breeze • fan', 262, 165, (c, w, h) => {
    text(c, 'そ よ 風', w * 0.5, h * 0.34, 58, '#fff9cc', w * 0.95, 710);
    text(c, 'S O Y O K A Z E', w * 0.5, h * 0.78, 25, '#fff9cc');
  });
  sheet(center, badge, 0, 0, 0.06, 0.063, 0.042);
  // A short lead, seated below the right-hand window.
  const socket = group(g, 1.401, 0.439, -0.156, -pi / 2);
  box(socket, rim, 0, 0, 0, 0.076, 0.115, 0.031, 0.006);
  box(socket, iron, 0, 0.012, 0.031, 0.035, 0.032, 0.033, 0.005);
  path(
    g,
    0x2c4044,
    [
      [1.057, 0.313, -0.281],
      [1.166, 0.301, -0.311],
      [1.304, 0.298, -0.227],
      [1.323, 0.321, -0.157],
      [1.314, 0.414, -0.147],
      [1.359, 0.451, -0.156],
    ],
    0.005,
    18,
    6
  );
  updates.push((t) => {
    head.rotation.y = swing(t) + 1.062;
    head.rotation.x = 0.106 + 0.006 * Math.sin(t * 1.621);
    motor.rotation.z = 7.31 * t;
  });
}

function weekly() {
  return art('Nagiura weekly', 944, 606, (g, w, h) => {
    const ink = '#263f51';
    g.fillStyle = '#f8edce';
    g.fillRect(0, 0, w, h);
    g.fillStyle = ink;
    g.fillRect(41, 102, 855, 7);
    g.fillRect(41, 114, 855, 2);
    text(g, '凪 浦 だ よ り', 459, 61, 61, ink, 553, 800);
    text(g, '第 148 号', 116, 74, 23, ink);
    text(g, '7 月 21 日', 807, 74, 25, ink);
    for (let i = 0; i < 2; i++) {
      for (let [j, c] of [...['島 の 音 楽 会'.replaceAll(' ', ''), '夕暮れの浜辺で'][i]].entries())
        text(g, c, 842 - i * 65, 169 + 54 * j, i === 0 ? 49 : 35, ink);
    }
    g.fillStyle = '#497a88';
    g.fillRect(297, 151, 403, 235);
    g.fillStyle = '#f2c479';
    g.beginPath();
    g.arc(441, 233, 54, 0, tau);
    g.fill();
    g.fillStyle = ink;
    g.beginPath();
    g.moveTo(297, 305);
    g.lineTo(412, 316);
    g.bezierCurveTo(500, 321, 566, 211, 624, 235);
    g.lineTo(700, 272);
    g.lineTo(700, 334);
    g.lineTo(297, 334);
    g.fill();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? '#d0d7ba' : '#829fa0';
      g.fillRect(298, 331 + i * 9, 401, 6);
    }
    g.fillStyle = '#fff7d0';
    g.fillRect(352, 245, 19, 87);
    g.fillRect(347, 232, 29, 26);
    g.fillStyle = '#b75732';
    g.fillRect(352, 275, 19, 21);
    g.fillRect(344, 227, 36, 9);
    text(g, '水ノ島  海の広場   18 : 30 開演', 494, 425, 28, ink, 379);
    const words = [
      '七月の浜に響く金管の音',
      '凪浦高校の吹奏楽部が',
      '夕立のあとを初演する',
      '海風を感じながら',
      '水面の光に包まれて',
      '最終の連絡船は十七時',
    ];
    words.forEach((str, i) => {
      for (let j = 0; j < str.length; j++) text(g, str[j], 239 - i * 34, 161 + j * 32, 25, ink);
    });
    g.fillStyle = '#ae522d';
    g.fillRect(295, 463, 405, 3);
    text(g, '凪 浦 高 校　吹 奏 楽 部', 505, 505, 25, '#aa522d');
    for (let j = 0; j < 6; j++) {
      g.fillStyle = ink;
      g.fillRect(57, 547 + j * 6, j % 2 ? 817 : 756, 2);
    }
  });
}
function loosePage(g, updates) {
  const p = group(g, -0.075, 0.257, 0.267, -0.127);
  box(p, 0xe4dbc1, 0, 0.002, 0, 0.258, 0.004, 0.164);
  box(p, 0xf4e6c5, 0, 0.005, 0, 0.258, 0.0018, 0.162).rotation.y = 0.011;
  // Keep the UV frame anchored at the fold. Only the free edge can bend.
  const flap = live(p, 0, 0.006, 0);
  const rows = Array.from({ length: 9 }, (_, j) =>
    Array.from({ length: 15 }, (_, i) => [0.258 * (i / 14 - 0.5), 0, 0.081 - (0.162 * j) / 8])
  );
  skin(flap, weekly(), rows);
  updates.push((t) => {
    const paper = flap.children[0];
    const attr = paper.geometry.attributes.position;
    const across = 1 - smooth(0.014, 0.295, Math.abs(swing(t - 0.237) + 1.166));
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 15; i++) {
        const [x, , z] = rows[j][i];
        const corner = smooth(0.861, 1.53, i / 14 + 0.576 * (j / 8));
        const phase = t * 6.774 + (3.17 * i) / 14 + (0.739 * j) / 8;
        const bend =
          (0.0008 + across * (0.022 + 0.006 * Math.sin(phase) + 0.003 * Math.cos(t * 9.3 + phase))) * corner;
        attr.setXYZ(
          j * 15 + i,
          x - 5.1 * bend * bend,
          0.0008 + bend + (0.002 * i) / 14,
          z + 1.81 * bend * bend
        );
      }
    attr.needsUpdate = true;
    paper.geometry.computeVertexNormals();
  });
}
function arrangement(g) {
  const vase = group(g, -0.283, 0.449, 0, 0.306);
  const jade = metal(0x2d7276);
  revolve(
    vase,
    jade,
    0,
    0,
    0,
    [
      [0, 0.001],
      [0.057, 0.001],
      [0.079, 0.019],
      [0.089, 0.062],
      [0.085, 0.094],
      [0.069, 0.118],
      [0.039, 0.142],
      [0.04, 0.188],
      [0.044, 0.193],
      [0.037, 0.197],
      [0.033, 0.189],
      [0.029, 0.147],
    ],
    27
  );
  for (let [r, y] of [
    [0.089, 0.063],
    [0.087, 0.082],
    [0.041, 0.179],
    [0.044, 0.194],
  ])
    ring(vase, rim, 0, y, 0, r, 0.0023, pi / 2);
  cyl(vase, iron, 0, 0.169, 0, 0.031, 0.012);
  for (let i = 0; i < 6; i++) {
    const h = [0.425, 0.356, 0.49, 0.417, 0.354, 0.29][i],
      x = [-0.114, -0.162, -0.043, 0.061, 0.132, -0.034][i];
    const z = [-0.044, 0.054, -0.032, 0.013, 0.057, 0.108][i];
    path(
      vase,
      0x357344,
      [
        [0, 0.148, 0.0],
        [x * 0.1, 0.205, z * 0.191],
        [0.41 * x, 0.24 + 0.429 * (h - 0.25), 0.729 * z],
        [x, h, z],
      ],
      0.0036,
      12,
      5
    );
    const bud = group(vase, x, h, z, i * 0.413 - 0.753);
    bud.rotation.x = -0.436 - 0.144 * i;
    for (let j = 0; j < 9; j++) {
      const petal = group(bud, 0, 0, 0, (j * tau) / 9);
      petal.rotation.z = 0.12 * Math.cos(j * 1.417);
      const rise = 0.017 + 0.003 * Math.sin(1.34 * i + j);
      skin(petal, [0xffefc2, 0xffb082, 0xfaf8de][i % 3], [
        [
          [-0.002, 0, 0.005],
          [0, 0, 0.005],
          [0.002, 0, 0.005],
        ],
        [
          [-0.01, 0.008, 0.023],
          [0, 0.005, 0.026],
          [0.01, 0.008, 0.023],
        ],
        [
          [-0.013, rise, 0.045],
          [0, rise - 0.006, 0.054],
          [0.013, rise, 0.045],
        ],
        [
          [-0.008, rise, 0.055],
          [0, rise - 0.004, 0.059],
          [0.008, rise, 0.055],
        ],
      ]);
    }
    ball(bud, 0xe68d32, 0, 0.008, 0, 0.017, 0.011, 0.017, 9);
    for (let j = 0; j < 3; j++) {
      const leaf = group(vase, x * 0.18, 0.207 + 0.016 * j, z * 0.36, 2.4 * j + 0.723 * i);
      leaf.rotation.z = 0.458 * Math.cos(0.772 * i + j);
      skin(leaf, [0x569548, 0x367543, 0x779844][j], [
        [
          [0, 0, 0],
          [0, 0, 0.002],
          [0, 0, 0],
        ],
        [
          [-0.017, 0.041, 0.037],
          [0, 0.049, 0.036],
          [0.017, 0.041, 0.037],
        ],
        [
          [-0.014, 0.058, 0.087],
          [0, 0.06, 0.086],
          [0.014, 0.058, 0.087],
        ],
        [
          [0, 0.047, 0.129],
          [0, 0.048, 0.13],
          [0, 0.047, 0.129],
        ],
      ]);
    }
  }
}
// Fan folded part way. Each strip catches a different amount of light.
function keepsake(g) {
  const p = group(g, 0.044, 0.451, 0.142, 2.57);
  const bamboo = wood(0xbf894d);
  const point = (r, i, y) => [Math.sin(i * 0.058) * r, y + (i % 2 ? 0.012 : 0), Math.cos(i * 0.058) * r];
  for (let i = -14; i <= 14; i += 2) rod(p, bamboo, [0, 0, 0], point(0.265, i, 0), 0.004, 0.0025, 5);
  for (let [a, b, c] of [
    [0.113, 0.138, 0x246e87],
    [0.138, 0.149, 0xc8974a],
    [0.149, 0.225, 0xffe4ac],
    [0.225, 0.249, 0x246e87],
    [0.249, 0.263, 0x358b9c],
  ]) {
    skin(
      p,
      c,
      [a, b].map((t) => Array.from({ length: 29 }, (_, i) => point(t, i - 14, 0.0035))),
      false,
      true
    );
  }
  for (let i of [-10, -7, -3, 1, 4, 8, 11]) {
    const y = (i % 2 ? 0.012 : 0) + 0.004;
    const [x, , z] = point(0.188 + 0.013 * Math.sin(i * 0.8), i, 0);
    const blossom = group(p, x, y, z);
    blossom.rotation.x = i % 2 ? 0.49 : 0;
    for (let j = 0; j < 5; j++)
      ball(
        blossom,
        0xb75643,
        Math.cos((j * tau) / 5) * 0.006,
        0.002,
        Math.sin((j * tau) / 5) * 0.006,
        0.005,
        0.002,
        0.005,
        6
      );
  }
  cyl(p, brass, 0, 0.002, 0, 0.009, 0.012);
}
export function summerRoom(g, table, cabinet, updates) {
  appliance(g, updates);
  loosePage(table, updates);
  arrangement(cabinet);
  keepsake(cabinet);
}
