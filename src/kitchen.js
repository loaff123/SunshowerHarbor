// Mint enamel galley. Dimensions are relative to the finished floor of
// the blue-roofed house, across the lane from the music room.
import {
  pi,
  group,
  box,
  cyl,
  ball,
  rod,
  path,
  ring,
  revolve,
  metal,
  wood,
  skin,
  paint,
  art,
  text,
  sheet,
  sides,
  iron,
} from './model.js';
import { mug } from './fittings.js';

const enamel = metal(0x99bcb3),
  offWhite = metal(0xfff5d6),
  handle = metal(0x224952);
const steel = metal(0x8caaa9),
  nickel = metal(0xcad4cc),
  scarlet = metal(0xd04429);

// Four counter sections leave an actual recess. The steel rolls over
// the porcelain lip, and turns up again at the strainer.
function sink(g) {
  const x = -0.556;
  const frame = (x0, x1, z0, z1) =>
    box(g, offWhite, (x0 + x1) * 0.5, 0.578, (z0 + z1) * 0.5, x1 - x0, 0.048, z1 - z0, 0.004);
  frame(-1.04, x - 0.234, -0.239, 0.239);
  frame(x + 0.234, 0.913, -0.239, 0.239);
  frame(x - 0.236, x + 0.236, -0.239, -0.138);
  frame(x - 0.236, x + 0.236, 0.144, 0.239);
  const basin = group(g, x, 0.602, 0.003);
  const corners = (w, d, y, r) =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (Math.floor(i / 5) * pi) / 2,
        theta = a + ((i % 5) * pi) / 8;
      return [
        Math.sign(Math.cos(a + 0.25)) * (w - r) + r * Math.cos(theta),
        y,
        Math.sign(Math.sin(a + 0.25)) * (d - r) + r * Math.sin(theta),
      ];
    });
  skin(
    basin,
    steel,
    [
      corners(0.254, 0.156, 0, 0.016),
      corners(0.25, 0.154, 0.006, 0.018),
      corners(0.239, 0.148, 0.006, 0.016),
      corners(0.226, 0.134, -0.001, 0.022),
      corners(0.219, 0.127, -0.089, 0.024),
      corners(0.203, 0.115, -0.105, 0.023),
      corners(0.176, 0.102, -0.112, 0.021),
      corners(0.017, 0.017, -0.118, 0.017),
    ],
    true
  );
  cyl(basin, handle, 0, -0.117, 0, 0.024, 0.004);
  ring(basin, nickel, 0, -0.115, 0, 0.021, 0.003, pi / 2, 0, 16, 5);
  for (let i = -3; i < 4; i++) box(basin, steel, i * 0.0046, -0.114, 0, 0.002, 0.002, 0.03 - i * i * 0.001);
  box(basin, nickel, -0.051, 0.007, -0.186, 0.234, 0.02, 0.049, 0.008);
  for (let s of sides) {
    cyl(basin, steel, -0.051 + s * 0.089, 0.025, -0.187, 0.016, 0.041);
    box(basin, nickel, -0.051 + s * 0.089, 0.047, -0.187, 0.054, 0.015, 0.016, 0.006);
    cyl(basin, s === 1 ? 0x267995 : 0xcf4c32, -0.051 + s * 0.089, 0.058, -0.187, 0.008, 0.007);
  }
  cyl(basin, nickel, -0.051, 0.027, -0.187, 0.023, 0.036);
  path(
    basin,
    nickel,
    [
      [-0.051, 0.031, -0.187],
      [-0.051, 0.182, -0.187],
      [-0.047, 0.218, -0.156],
      [-0.037, 0.221, -0.093],
      [-0.035, 0.204, -0.033],
      [-0.035, 0.163, -0.024],
    ],
    0.012,
    28,
    10
  );
  cyl(basin, handle, -0.035, 0.16, -0.024, 0.016, 0.017);
  ring(basin, nickel, -0.035, 0.162, -0.024, 0.017, 0.002, pi / 2);
  const soap = group(g, -0.868, 0.603, -0.123);
  cyl(soap, metal(0x65a495), 0, 0.066, 0, 0.037, 0.13, 0.031, 16);
  cyl(soap, offWhite, 0, 0.136, 0, 0.018, 0.028);
  box(soap, offWhite, 0.016, 0.154, 0.0, 0.061, 0.012, 0.018, 0.005);
  cyl(soap, 0xe2d59a, 0, 0.075, 0, 0.038, 0.053, 0.036, 16);
  // Indigo stripes on the uppermost bowl.
  for (let j = 0; j < 4; j++) {
    const y = 0.611 + 0.024 * j;
    revolve(
      g,
      j % 2 ? offWhite : iron,
      -0.913,
      y,
      0.069,
      [
        [0.019, -0.007],
        [0.048, -0.007],
        [0.073, 0.019],
        [0.081, 0.032],
        [0.076, 0.035],
        [0.069, 0.021],
        [0.041, 0.002],
        [0, 0.002],
      ],
      22
    );
  }
  ring(g, 0x2a5874, -0.913, 0.712, 0.069, 0.078, 0.002, pi / 2);
  const drainer = group(g, -0.082, 0.604, -0.022);
  box(drainer, enamel, 0, 0.006, 0, 0.318, 0.012, 0.218, 0.005);
  for (let s of sides) {
    const z = 0.094 * s;
    rod(drainer, nickel, [-0.155, 0.056, z], [0.155, 0.056, z], 0.004);
    for (let k of sides) rod(drainer, steel, [k * 0.153, 0.008, z], [k * 0.153, 0.059, z], 0.004);
  }
  for (let j = 0; j < 6; j++) {
    const x = -0.13 + j * 0.038;
    path(
      drainer,
      steel,
      [
        [x, 0.014, -0.094],
        [x, 0.015, -0.064],
        [x, 0.082, -0.035],
        [x, 0.082, 0.035],
        [x, 0.015, 0.064],
        [x, 0.014, 0.094],
      ],
      0.003,
      10,
      5
    );
    if (j === 5) break;
    const plate = group(drainer, x + 0.018, 0.104, 0.006);
    plate.rotation.z = pi / 2 - 0.131;
    revolve(
      plate,
      offWhite,
      0,
      0,
      0,
      [
        [0, -0.011],
        [0.046, -0.011],
        [0.071, -0.005],
        [0.086, 0.006],
        [0.087, 0.012],
        [0.065, 0.003],
        [0.03, -0.003],
        [0, -0.003],
      ],
      24
    );
    ring(plate, j % 2 ? 0x365c7e : 0x64866c, 0, 0.01, 0, 0.085, 0.003, pi / 2, 0, 24, 5);
  }
  cyl(drainer, metal(0x3f7481), 0.106, 0.061, 0.012, 0.036, 0.114, 0.039);
  for (let j = 0; j < 7; j++) {
    const k = j * 2.399,
      dy = (j % 3) * 0.018;
    rod(
      drainer,
      j % 2 ? 0xb56e40 : 0x704035,
      [0.106, 0.021, 0.012],
      [0.106 + 0.056 * Math.sin(k), 0.213 + dy, 0.012 + 0.063 * Math.cos(k)],
      0.002,
      0.005,
      6
    );
  }
}
function hob(g) {
  const p = group(g, 0.51, 0.604, 0.008);
  box(p, handle, 0, 0.034, 0, 0.717, 0.066, 0.402, 0.011);
  box(p, metal(0x537178), 0, 0.07, 0, 0.722, 0.022, 0.409, 0.009);
  box(p, metal(0xc1bdaa), 0, 0.033, 0.202, 0.697, 0.041, 0.009);
  for (const s of sides) {
    const x = s * 0.168;
    cyl(p, iron, x, 0.083, -0.014, 0.103, 0.014, 0.112, 28);
    ring(p, nickel, x, 0.085, -0.014, 0.129, 0.005, pi / 2);
    ring(p, 0x21363f, x, 0.101, -0.014, 0.084, 0.008, pi / 2);
    for (let j = 0; j < 4; j++)
      box(group(p, x, 0.103, -0.014, (pi * j) / 2), iron, 0.088, 0, 0, 0.084, 0.033, 0.012);
    cyl(p, iron, x, 0.031, 0.218, 0.024, 0.026, 0.02, 16).rotation.x = pi / 2;
    box(p, offWhite, x, 0.041, 0.232, 0.003, 0.016, 0.003);
  }
  const pot = group(p, -0.168, 0.121, -0.014, -0.302);
  revolve(
    pot,
    scarlet,
    0,
    0,
    0,
    [
      [0, 0],
      [0.091, 0],
      [0.108, 0.013],
      [0.119, 0.048],
      [0.117, 0.091],
      [0.095, 0.131],
      [0.077, 0.142],
      [0.072, 0.147],
    ],
    30
  );
  ring(pot, nickel, 0, 0.014, 0, 0.106, 0.004, pi / 2);
  cyl(pot, offWhite, 0, 0.148, 0, 0.081, 0.018, 0.073, 26);
  ring(pot, scarlet, 0, 0.144, 0, 0.079, 0.004, pi / 2);
  cyl(pot, iron, 0, 0.171, 0, 0.013, 0.028, 0.019);
  ball(pot, iron, 0, 0.187, 0, 0.027, 0.012, 0.027);
  for (let s of sides) cyl(pot, nickel, 0.093 * s, 0.107, 0, 0.019, 0.057).rotation.z = pi / 2;
  path(
    pot,
    iron,
    [
      [-0.111, 0.113, 0],
      [-0.128, 0.22, 0],
      [-0.094, 0.268, 0],
      [0, 0.275, 0],
      [0.112, 0.258, 0],
      [0.129, 0.187, 0],
      [0.111, 0.113, 0],
    ],
    0.011,
    28,
    8
  );
  const spout = group(pot, 0.084, 0.044, 0);
  spout.rotation.z = -0.699;
  revolve(
    spout,
    scarlet,
    0,
    0,
    0,
    [
      [0.036, 0],
      [0.037, 0.031],
      [0.021, 0.101],
      [0.022, 0.132],
      [0.017, 0.132],
      [0.016, 0.119],
    ],
    17
  );
  ring(spout, nickel, 0, 0.133, 0, 0.02, 0.003, pi / 2);
  cyl(spout, 0x442e2b, 0, 0.123, 0, 0.017, 0.005);
}
function reminder() {
  return art('Refrigerator memo', 392, 494, (g, w, h) => {
    g.fillStyle = '#fff6d1';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ebc592';
    for (let j = 0; j < 6; j++) g.fillRect(24, 160 + j * 60, 344, 2);
    text(g, '7 / 21', 117, 94, 52, '#ad4130');
    for (const [i, s] of [
      'おにぎり   2 つ',
      '水   ・   タオル',
      '楽譜   ・   譜面台',
      '15 : 30   港 に 集合',
    ].entries()) {
      g.strokeStyle = '#23566a';
      g.lineWidth = 3;
      g.strokeRect(41, 187 + 60 * i, 22, 22);
      text(g, s, 220, 201 + 60 * i, 32, '#265462', 271, 560);
      if (i !== 3) {
        g.lineWidth = 6;
        g.strokeStyle = '#a4442d';
        g.beginPath();
        g.moveTo(42, 192 + 60 * i);
        g.lineTo(57, 203 + 60 * i);
        g.lineTo(79, 172 + 60 * i);
        g.stroke();
      }
    }
    text(g, '17 : 00  水ノ島 行き', 204, 430, 32, '#b34c33', 316, 700);
  });
}
function fridge(a) {
  const f = group(a, 1.068, 0.283, -0.695);
  box(f, metal(0xd9ddc6), 0, 0.618, 0, 0.502, 1.198, 0.616, 0.033);
  box(f, iron, 0, 0.033, 0, 0.464, 0.064, 0.541, 0.008);
  for (let [y, h] of [
    [0.403, 0.755],
    [1.001, 0.397],
  ]) {
    box(f, offWhite, 0, y, 0.329, 0.498, h, 0.069, 0.025);
    path(
      f,
      handle,
      [
        [-0.165, y - 0.273 * h, 0.357],
        [-0.165, y - 0.242 * h, 0.392],
        [-0.165, y, 0.393],
        [-0.165, y + 0.243 * h, 0.392],
        [-0.165, y + 0.272 * h, 0.357],
      ],
      0.011,
      16,
      8
    );
    for (let s of sides) box(f, nickel, -0.165, y + s * 0.269 * h, 0.373, 0.037, 0.026, 0.026, 0.005);
  }
  const card = group(f, 0.048, 0.607, 0.367);
  card.rotation.z = -0.052;
  sheet(card, reminder(), 0, 0, 0, 0.202, 0.254);
  cyl(card, metal(0xa9462d), 0, 0.106, 0.007, 0.018, 0.014, 0.016, 16).rotation.x = pi / 2;
  const badge = art('Cliff appliances', 420, 96, (g, w, h) => {
    g.fillStyle = '#335763';
    g.fillRect(0, 0, w, h);
    text(g, 'S H I O K A Z E', w * 0.5, h * 0.51, 49, '#f3e6c5', w * 0.9);
  });
  sheet(f, badge, 0.082, 1.135, 0.365, 0.193, 0.044);
  for (let i = 0; i < 3; i++)
    ball(
      f,
      [0x47968b, 0xe6a536, 0xd66142][i],
      0.052 + 0.058 * i,
      1.014 - 0.036 * Math.sin(i * 2.711),
      0.371,
      0.02,
      0.02,
      0.011
    );
}
export function kitchen(a, table, citrus) {
  const g = group(a, -0.124, 0.282, -0.805);
  box(g, enamel, -0.064, 0.257, 0, 1.923, 0.405, 0.459, 0.016);
  box(g, handle, -0.064, 0.036, 0, 1.88, 0.083, 0.392);
  box(g, steel, -0.064, 0.503, 0.198, 1.922, 0.104, 0.035);
  box(g, steel, -0.064, 0.503, -0.198, 1.922, 0.104, 0.035);
  for (let x of [-1.019, 0.89]) box(g, enamel, x, 0.503, 0, 0.014, 0.106, 0.44);
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.382 - 0.064;
    box(g, metal(j % 2 ? 0x9ec7b9 : 0x90b7b1), x, 0.31, 0.236, 0.373, 0.469, 0.037, 0.011);
    const side = j % 2 ? -1 : 1;
    box(g, handle, x + 0.119 * side, 0.421, 0.27, 0.019, 0.107, 0.015, 0.003);
    for (let k of sides) box(g, nickel, x + 0.119 * side, 0.421 + k * 0.051, 0.263, 0.024, 0.01, 0.021);
  }
  box(g, steel, -0.064, 0.666, -0.232, 1.948, 0.173, 0.025);
  for (let j = 0; j < 26; j++)
    for (let i = 0; i < 2; i++) {
      const x = -0.997 + j * 0.0747;
      box(
        g,
        metal([0x93c3ca, 0x91bcae, 0xaad0c8, 0xaccac3][(j * 79 + i + (j % 3)) % 4]),
        x,
        0.631 + 0.073 * i,
        -0.217,
        0.071,
        0.07,
        0.011,
        0.003
      );
    }
  sink(g);
  hob(g);
  fridge(a);
  const x = -0.425;
  rod(g, nickel, [x - 0.111, 0.46, 0.291], [x + 0.111, 0.46, 0.291], 0.008);
  for (let s of sides) rod(g, handle, [x + 0.108 * s, 0.46, 0.248], [x + 0.108 * s, 0.46, 0.29], 0.01);
  const towelRows = [
    [0.297, 0.266],
    [0.467, 0.277],
    [0.473, 0.29],
    [0.465, 0.303],
    [0.391, 0.308],
    [0.24, 0.304],
    [0.195, 0.302],
  ];
  const folds = towelRows.map(([y, z]) =>
    Array.from({ length: 19 }, (_, i) => [
      x + (i - 9) * 0.009,
      y + 0.004 * Math.sin(i * 1.24),
      z + 0.005 * Math.cos(i * 1.23),
    ])
  );
  skin(g, paint(0xfaf2d6, 13), folds);
  for (let y of [0.215, 0.227])
    skin(
      g,
      0xb8422e,
      [0, 0.005].map((d) => folds[6].map(([x, t, z]) => [x, y + d + t - 0.195, z + 0.002]))
    );
  const t = group(a, 0.221, 0.282, 0.268, -0.074);
  table(t, 1.023, 0.657, 0.535, wood(0xcb9765));
  citrus(t, -0.171, 0.536, -0.054);
  const board = group(t, 0.131, 0.536, 0.104, 0.078);
  box(board, wood(0xedc17b), 0, 0.013, 0, 0.317, 0.026, 0.19, 0.006);
  for (let j = 0; j < 3; j++) {
    const p = group(board, -0.093 + j * 0.053, 0.028, -0.018 + 0.011 * j, 0.156 * j);
    ball(p, 0xf29832, 0, 0.021, 0, 0.022, 0.024, 0.035);
    rod(p, 0xffdd87, [-0.002, 0.039, -0.025], [0.002, 0.041, 0.023], 0.004);
  }
  path(
    board,
    0xed9a37,
    [
      [0.056, 0.006, -0.044],
      [0.106, 0.026, -0.065],
      [0.135, 0.025, -0.041],
      [0.143, 0.015, 0.017],
      [0.094, 0.028, 0.035],
      [0.066, 0.012, 0.011],
    ],
    0.011,
    19,
    8
  );
  mug(t, 0.254, 0.536, -0.109, 0.044);
  for (let s of sides) {
    const chair = group(t, s * 0.675, 0, 0.046, (s * -pi) / 2 + 0.159);
    table(chair, 0.328, 0.311, 0.317, wood(0xb9774c));
    for (let j of sides) box(chair, wood(0x78503c), j * 0.131, 0.464, -0.134, 0.033, 0.344, 0.038);
    box(chair, wood(0xaa7451), 0, 0.589, -0.121, 0.345, 0.106, 0.037, 0.012);
  }
}
