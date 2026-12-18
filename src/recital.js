// A small part book with four-bar phrases. The same melody is on the music
// stand, the marked copy open to the second page on the desk.
import {
  pi,
  tau,
  group,
  box,
  cyl,
  rod,
  ring,
  ball,
  metal,
  wood,
  paint,
  art,
  text,
  sheet,
  skin,
  brass,
  iron,
  sides,
  path,
} from './model.js';

function sheetMusic() {
  return art('Nagiura school • after the rain', 1536, 826, (g, w, h) => {
    const ink = '#253b45',
      mark = '#bc4735';
    g.fillStyle = '#fff6d9';
    g.fillRect(0, 0, w, h);
    g.lineWidth = 2;
    function stroke(pts, color = ink, width = 2) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      for (const p of pts) g.lineTo(...p);
      g.stroke();
    }
    const melody = [
      [1, 3, 4, 5, 6, 5, 3, 1, 0, 1, 3, 4, 3, 1, 1, 0],
      [-1, 0, 1, 2, 3, 2, 1, 0, -1, 1, 3, 4, 5, 4, 2, 3],
      [4, 3, 2, 1, 3, 5, 8, 7, 6, 3, 1, 4, 3, 2, 1, 2],
      [1, 3, 4, 5, 6, 5, 3, 1, 0, 1, 2, 4, 3, 1, 1, 1],
    ];
    for (let k of [0, 1]) {
      g.save();
      g.translate((k * w) / 2, 0);
      text(g, k ? 'II.  波 の 行 方' : 'I.  夕 立 の あ と', 384, 66, 38, ink, 410);
      text(g, 'Trumpet in B♭', 125, 55, 22, ink, 182, 630);
      text(g, '凪浦高校  吹奏楽部', 622, 55, 20, ink, 188);
      text(g, k ? 'Andante    72' : 'Allegretto   96', 121, 118, 24, ink, 174, 550);
      text(g, '−  ' + (k + 1) + '  −', 384, 789, 20, ink);
      for (let row = 0; row < 4; row++) {
        const y = 181 + row * 155;
        for (let i = 0; i < 5; i++)
          stroke(
            [
              [44, y + 14 * i],
              [711, y + 14 * i],
            ],
            ink,
            2
          );
        g.save();
        g.translate(68, y + 30);
        g.beginPath();
        g.moveTo(-4, 5);
        g.bezierCurveTo(8, -6, 23, 9, 12, 22);
        g.bezierCurveTo(-4, 36, -29, 17, -15, 1);
        g.bezierCurveTo(-6, -9, 19, -26, 7, -45);
        g.bezierCurveTo(-13, -19, 21, 39, 5, 46);
        g.bezierCurveTo(-6, 53, -9, 46, -9, 39);
        g.strokeStyle = ink;
        g.lineWidth = 4;
        g.stroke();
        g.restore();
        if (!row) for (let j of [0, 1]) text(g, '4', 104, y + 14 + 28 * j, 28, ink);
        text(g, String(1 + k * 16 + row * 4), 51, y - 19, 14, ink);
        for (let m = 0; m < 4; m++) {
          const left = 128 + 145 * m;
          let arch = 0;
          for (let n = 0; n < 4; n++) {
            const x = left + 17 + n * 34;
            const a = melody[row][m * 4 + n] + (k === 1 && m < 3 ? (row % 2 ? 2 : -1) : 0);
            const h = y + 49 - a * 7;
            arch = Math.max(arch, a);
            if (k && row === 3 && m === 3 && n > 0) continue;
            const long = k && row === 3 && m === 3;
            g.fillStyle = ink;
            g.beginPath();
            g.ellipse(x, h, long ? 11 : 9, 6.3, -0.398, 0, tau);
            g.fill();
            if (long) {
              g.fillStyle = '#fff6d9';
              g.beginPath();
              g.ellipse(x, h, 6, 3.8, 0.571, 0, tau);
              g.fill();
            } else {
              const dir = a >= 3 ? -1 : 1;
              stroke(
                [
                  [x + dir * 7, h],
                  [x + dir * 7, h - dir * 36],
                ],
                ink,
                2.8
              );
            }
            if (a >= 9)
              stroke([
                [x - 13, y - 14],
                [x + 12, y - 14],
              ]);
          }
          if ((m + row + k) % 3 === 1) {
            const f = y + 21 - 7 * arch;
            g.beginPath();
            g.moveTo(left + 11, f);
            g.quadraticCurveTo(left + 67, f - 26, left + 123, f);
            g.strokeStyle = ink;
            g.lineWidth = 2;
            g.stroke();
          }
          stroke([
            [left + 141, y],
            [left + 141, y + 56],
          ]);
        }
        if (row === 3)
          stroke(
            [
              [715, y],
              [715, y + 56],
            ],
            ink,
            4
          );
        text(g, ['mp', 'p', 'mf', 'p'][row], 154, y + 85, 21, ink);
        if (row === k + 1) {
          g.beginPath();
          g.ellipse(422, y + 23, 81, 52, -0.176, 0, tau);
          g.strokeStyle = mark;
          g.lineWidth = 3;
          g.stroke();
          text(g, 'ブレス', 533, y - 32, 20, mark, 128);
        }
        if (row === 1)
          stroke([
            [545, y + 80],
            [663, y + 71],
            [545, y + 64],
          ]);
      }
      g.restore();
    }
    const fold = g.createLinearGradient(706, 0, 830, 0);
    fold.addColorStop(0, '#6f552900');
    fold.addColorStop(0.47, '#73503064');
    fold.addColorStop(0.53, '#6a442944');
    fold.addColorStop(1, '#79532700');
    g.fillStyle = fold;
    g.fillRect(705, 0, 127, h);
  });
}

// Fold the two pages over a bound spine, preserving legibility at close range.
export function studyScore(score) {
  for (let i = 0; i < 3; i++)
    box(score, 0xf6ebcb, 0, 0.012 + 0.0019 * i, 0, 0.497 - 0.001 * i, 0.0017, 0.274 - 0.0008 * i, 0.0007);
  const row = (v) =>
    Array.from({ length: 41 }, (_, j) => {
      const k = (j - 20) / 20,
        t = Math.abs(k);
      return [
        k * 0.245,
        0.019 + 0.0095 * Math.sin(t * pi * 0.92) + 0.004 * Math.sin(t * pi * 1.86) + 0.003 * v * v * t,
        0.1355 - 0.271 * v,
      ];
    });
  const pages = Array.from({ length: 6 }, (_, j) => row(j / 5));
  skin(score, sheetMusic(), pages);
  for (let i = 0; i < 2; i++) {
    const x = 0.179 + i * 0.031;
    box(score, [0xee834a, 0x71a2b8][i], x, 0.012, -0.144, 0.023, 0.001, 0.036);
  }
  // The red marker rides over the front lip and hangs free.
  const route = [
    [0.023, 0.118],
    [0.027, 0.136],
    [0.033, 0.148],
    [0.035, 0.155],
    [0.025, 0.164],
    [0.01, 0.177],
  ];
  skin(
    score,
    0xb43723,
    route.map(([y, z]) => [
      [-0.109, y, z],
      [-0.1, y, z],
    ])
  );
}
export function standScore(g) {
  sheet(g, sheetMusic(), 0, -0.007, 0.014, 0.446, 0.266);
}

function tempo(g) {
  const p = group(g, -0.322, 0.552, -0.132, 0.161);
  const walnut = wood(0x8f4935),
    gold = metal(0xe3b565);
  box(p, walnut, 0, 0.019, 0, 0.148, 0.029, 0.123, 0.006);
  for (const s of sides) for (const b of sides) cyl(p, iron, 0.058 * s, 0.004, 0.043 * b, 0.009, 0.009);
  const ringAt = (x, y, z) => [
    [-x, y, z],
    [x, y, z],
    [x, y, -z],
    [-x, y, -z],
  ];
  skin(p, walnut, [ringAt(0.07, 0.027, 0.055), ringAt(0.027, 0.254, 0.027)], true, true);
  box(p, walnut, 0, 0.257, 0, 0.055, 0.008, 0.055, 0.003);
  const board = group(p, 0, 0.14, 0.044);
  board.rotation.x = -0.121;
  const plate = art('Metronome plate', 153, 637, (g, w, h) => {
    g.fillStyle = '#e3be78';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#473531';
    g.fillRect(6, 7, w - 12, h - 14);
    for (let [i, n] of [40, 46, 52, 60, 66, 72, 80, 88, 96, 108, 120, 132, 144, 160, 184, 208].entries()) {
      text(g, String(n), i % 2 ? 119 : 32, 35 + 38 * i, 26, '#ffefbd');
      g.fillStyle = '#f6d085';
      g.fillRect(i % 2 ? 80 : 52, 33 + 38 * i, 21, 4);
    }
  });
  sheet(board, plate, 0, 0.009, 0.001, 0.049, 0.193);
  box(board, gold, 0, 0.014, 0.005, 0.004, 0.208, 0.003);
  box(board, gold, 0, 0.004, 0.011, 0.027, 0.019, 0.012, 0.002);
  cyl(board, iron, 0, -0.088, 0.012, 0.017, 0.012, 0.017, 14).rotation.x = pi / 2;
  ball(board, gold, 0, -0.088, 0.02, 0.009, 0.009, 0.005, 12);
  rod(p, gold, [0.054, 0.074, 0], [0.091, 0.074, 0], 0.005);
  for (let s of sides) ring(p, gold, 0.092, 0.074 + s * 0.009, 0, 0.009, 0.002, 0, pi / 2, 14, 5);
}
function pencil(g, x, z, a, paint) {
  const p = group(g, x, 0.558, z, a);
  rod(p, paint, [-0.079, 0, 0], [0.068, 0, 0], 0.005, 0.005, 6);
  rod(p, 0xe6b876, [0.068, 0, 0], [0.081, 0, 0], 0.005, 0.0016, 6);
  rod(p, 0x27394a, [0.08, 0, 0], [0.084, 0, 0], 0.0017, 0.0004, 6);
  rod(p, metal(0xceb579), [-0.08, 0, 0], [-0.07, 0, 0], 0.0054);
  rod(p, 0xe8a691, [-0.089, 0, 0], [-0.08, 0, 0], 0.005);
}
function flyer() {
  return art('Summer recital', 336, 457, (g, w, h) => {
    g.fillStyle = '#eab74d';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d6070';
    g.fillRect(11, 11, w - 22, h - 22);
    text(g, '凪浦高校   吹奏楽部', 168, 58, 21, '#f7e3a5');
    text(g, '島 の 音 楽 会', 168, 111, 38, '#fff8e1', 276);
    text(g, 'Summer concert', 168, 150, 19, '#ffd886');
    g.fillStyle = '#ffbe61';
    g.beginPath();
    g.arc(86, 201, 24, 0, tau);
    g.fill();
    g.fillStyle = '#6bb8ac';
    g.beginPath();
    g.moveTo(12, 283);
    g.quadraticCurveTo(131, 286, 197, 202);
    g.quadraticCurveTo(270, 283, 324, 282);
    g.lineTo(325, 323);
    g.lineTo(11, 323);
    g.fill();
    g.fillStyle = '#fff5cf';
    g.fillRect(54, 272, 75, 13);
    g.fillRect(78, 253, 33, 21);
    g.fillRect(90, 237, 5, 22);
    for (let j = 0; j < 4; j++) g.fillRect(38 + j * 76, 293 + (j % 2) * 12, 45, 4);
    text(g, '7.21    18 : 30', 168, 369, 33, '#ffe49c');
    text(g, '水ノ島   海の広場', 168, 409, 23, '#fdf4d1');
  });
}
export function practice(g, lamp, books) {
  tempo(g);
  const pencils = group(g, -0.568, 0.552, 0.081);
  cyl(pencils, metal(0x225965), 0, 0.061, 0, 0.043, 0.118, 0.046, 18);
  ring(pencils, brass, 0, 0.119, 0, 0.046, 0.002, pi / 2);
  cyl(pencils, 0x304652, 0, 0.121, 0, 0.041, 0.002);
  for (let i = 0; i < 8; i++) {
    const a = 2.4 * i,
      h = 0.164 + (i % 4) * 0.017;
    const x = Math.sin(a),
      z = Math.cos(a);
    rod(
      pencils,
      [0xe29534, 0xb84432, 0x3a7a87, 0x325370][i % 4],
      [x * 0.008, 0.012, z * 0.008],
      [x * 0.052, h, z * 0.049],
      0.005,
      0.005,
      6
    );
    rod(pencils, 0xf6ca8c, [x * 0.052, h, z * 0.049], [x * 0.054, h + 0.014, z * 0.05], 0.005, 0.001, 6);
  }
  pencil(g, 0.109, 0.232, 0.047, 0xd85333);
  pencil(g, 0.121, 0.266, -0.196, 0xe8a82e);
  const sheetPad = group(g, -0.342, 0.553, 0.173, 0.134);
  const plan = art('Band practice record', 453, 604, (c, w, h) => {
    c.fillStyle = '#f7eecf';
    c.fillRect(0, 0, w, h);
    text(c, '練習ノート    7 月 21 日', 228, 49, 26, '#1b475c', 390);
    for (let j = 0; j < 11; j++) {
      c.fillStyle = '#8aacbb';
      c.fillRect(33, 99 + j * 46, 385, 2);
    }
    text(c, '①  夕立のあと　 96', 205, 129, 26, '#354553');
    text(c, '②  波の行方　　 72', 204, 177, 26, '#354553');
    text(c, '16 小節   息つぎ', 237, 271, 26, '#b34329');
    text(c, '17 : 00  最終便 !', 196, 456, 27, '#354553');
    text(c, '水ノ島', 329, 506, 23, '#1b475c');
  });
  box(sheetPad, 0x386974, 0, 0.004, 0, 0.158, 0.008, 0.213, 0.003);
  box(sheetPad, 0xfcf1cc, 0, 0.011, 0, 0.15, 0.009, 0.207);
  sheet(sheetPad, plan, 0, 0.016, 0, 0.148, 0.206, 0, -pi / 2);
  for (let i = 0; i < 14; i++)
    ring(sheetPad, iron, -0.071, 0.011, -0.093 + i * 0.014, 0.011, 0.0014, 0, 0, 11, 5);
  for (let [i, m] of books.entries())
    if (i === books.length - 1) sheet(m, flyer(), 0, 0.0366, 0, 0.134, 0.186, 0, -pi / 2);
  const rubber = group(g, 0.361, 0.558, 0.214, -0.187);
  box(rubber, 0xffefdc, 0, 0.001, 0, 0.057, 0.015, 0.028, 0.003);
  box(rubber, 0x284a6d, -0.004, 0.002, 0, 0.032, 0.016, 0.029, 0.002);
  // Twin hinges, thumb switch and the tail of the lamp cord.
  for (let s of sides) cyl(lamp, iron, 0.022 * s, 0.267, -0.071, 0.014, 0.008, 0.014, 14).rotation.z = pi / 2;
  box(lamp, brass, 0.041, 0.038, 0.029, 0.026, 0.011, 0.017, 0.003);
  path(
    g,
    iron,
    [
      [-0.568, 0.57, -0.184],
      [-0.608, 0.562, -0.246],
      [-0.565, 0.559, -0.297],
      [-0.472, 0.557, -0.343],
      [-0.467, 0.538, -0.37],
      [-0.53, 0.154, -0.549],
      [-0.68, 0.027, -0.683],
      [-0.741, 0.119, -0.651],
    ],
    0.004,
    32,
    5
  );
  const plate = group(g, -0.744, 0.139, -0.69, 0.092);
  box(plate, metal(0xd1c9ab), 0, 0, 0, 0.071, 0.123, 0.026, 0.006);
  box(plate, iron, 0, -0.02, 0.023, 0.032, 0.032, 0.035, 0.004);
  for (let s of sides) box(plate, 0x3b4042, 0.011 * s, 0.029, 0.012, 0.004, 0.019, 0.005);
}

// A single spine atlas keeps a shelf of hardbacks in one draw.
const titles = [
  '海の生物',
  '音楽入門',
  '島の歳時記',
  '色彩と光',
  '旋律の練習',
  '小さな航海',
  '空の図鑑',
  '和声学',
  '凪浦高校',
  '野の花',
  '港の日記',
  '天体観測',
  '潮騒と風',
  '吹奏楽曲集',
  '水ノ島',
  '気象観察',
  '海辺の鳥',
  '青い譜面',
];
const binding = [0x29495b, 0xcdbf87, 0xd78633, 0xad4132, 0x407567, 0x6d4851];
function jackets() {
  return art('Books • hill house', titles.length * 94, 472, (g, w, h) => {
    for (let [i, title] of titles.entries()) {
      const x = i * 94;
      const light = i % 6 === 1 || i % 6 === 2;
      const ink = light ? '#2b475c' : '#ffe8ae';
      g.fillStyle = '#' + binding[i % 6].toString(16).padStart(6, '0');
      g.fillRect(x, 0, 94, h);
      g.fillStyle = ink;
      for (let y of [17, 27, 431, 452]) g.fillRect(x, y, 94, 4);
      for (let [k, c] of [...title].entries()) text(g, c, x + 47, 86 + 52 * k, 42, ink, 79, 640);
      text(g, String(i + 1).padStart(2, '0'), x + 47, 386, 32, ink, 78, 480);
      if (i % 3 === 1) {
        g.fillStyle = ink;
        g.fillRect(x + 8, 330, 78, 8);
      }
    }
  });
}
export function volume(g, w, h, d, i) {
  const k = (11 * i + 3) % titles.length;
  const cover = binding[k % binding.length],
    th = 0.0026;
  for (let s of sides) box(g, cover, (s * (w - th)) / 2, h / 2, 0, th, h, d);
  box(g, 0xf7e7c2, 0, h * 0.5, -0.002, w - 0.004, h - 0.005, d - 0.008);
  box(g, cover, 0, h * 0.5, d * 0.5 - 0.003, w, h, 0.006);
  const spine = sheet(g, jackets(), 0, h * 0.5, d * 0.5 + 0.0007, w - 0.001, h);
  spine.geometry = spine.geometry.clone();
  const uv = spine.geometry.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setX(j, (k + 0.044 + 0.912 * uv.getX(j)) / titles.length);
}
