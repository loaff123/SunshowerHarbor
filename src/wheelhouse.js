import { socketPanel, rearVHF, mailingCard } from './electrics.js';
import { raincoat } from './oilskin.js';
import {
  pi,
  tau,
  group,
  live,
  box,
  ball,
  cyl,
  rod,
  ring,
  path,
  sheet,
  metal,
  ceiling,
  glass,
  wood,
  glow,
  paint,
  art,
  label,
  text,
  white,
  brass,
  iron,
  sides,
  rng,
} from './model.js';
import { lifeRing, mug, thermos } from './fittings.js';
import { wheel, wiper } from './instruments.js';

const enamel = metal(0xfffdf0),
  chrome = metal(0xa3b9b7),
  seal = 0x334952,
  teak = wood(0xaf6a3a);
function display(type, boat) {
  return {
    ...art(
      'sonar' + type,
      384,
      288,
      (g, w, h) => {
        const r = rng(2318 + type);
        g.fillStyle = '#062c3d';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#347383';
        g.lineWidth = 1.8;
        for (let i = 0; i < 13; i++) {
          g.beginPath();
          g.moveTo(i * 32, 24);
          g.lineTo(i * 32, h - 22);
          g.stroke();
          g.beginPath();
          g.moveTo(0, i * 24);
          g.lineTo(w, i * 24);
          g.stroke();
        }
        if (type === 0) {
          g.translate(163, 143);
          for (let i = 0; i < 4; i++) {
            g.strokeStyle = '#30e498';
            g.beginPath();
            g.arc(0, 0, 31 * (i + 1), 0, tau);
            g.stroke();
          }
          for (let j = 0; j < 16; j++) {
            g.rotate(pi / 8);
            g.fillStyle = '#53c4ab';
            g.fillRect(-1, 113, 2, 12);
            if (r() < 0.5) {
              g.fillStyle = '#c2ff6c';
              g.fillRect(0, r(55, 92), 7, r(2, 7));
            }
          }
          g.setTransform(1, 0, 0, 1, 0, 0);
          text(g, '0.5 NM', 329, 54, 22, '#abffba');
          text(g, 'kt', 354, 92, 18, '#8df4de');
          text(g, 'N 35° 18.3′', 298, 241, 16, '#7bddc0');
        } else {
          for (let i = 0; i < w; i += 4) {
            let d = 178 + Math.sin((i * tau) / 192) * 21 + Math.sin((i * tau) / 64) * 5 + r(-10, 10);
            for (const [j, c] of ['#39efca', '#f4dc63', '#fb773e', '#9d3856'].entries()) {
              g.fillStyle = c;
              g.fillRect(i, d + j * 8, 4, j === 3 ? 96 : 9);
            }
            if (i % 40 === 0) {
              g.fillStyle = '#ffd879';
              g.fillRect(i, r(68, 154), 14, 4);
            }
          }
          text(g, 'm', 131, 67, 32, '#fff69c');
          text(g, '22.3°C', 301, 53, 26, '#64dfe2');
        }
        g.fillStyle = '#18576a';
        g.fillRect(0, 0, w, 23);
        g.fillRect(0, h - 24, w, 24);
        if (type) text(g, 'FISH FINDER     50kHz', 106, 13, 15, '#cefaff');
        else {
          text(g, 'RADAR     HDG', 80, 13, 15, '#cefaff');
          text(g, '°', 199, 13, 15, '#cefaff');
        }
        text(g, 'AUTO    CH 2', 70, 276, 14, '#f5f4c8');
        for (let x of [162, 194]) text(g, ':', x, 275, 15, '#f5f4c8');
        text(g, 'V', 318, 276, 14, '#f5f4c8');
      },
      true
    ),
    k: [15, 31, 33, 58][boat] + type,
  };
}
const logbooks = [
  {
    date: '7 / 18',
    name: '晴海丸',
    fish: '真鯛',
    size: 62,
    route: [
      [171, 215],
      [328, 294],
      [397, 521],
    ],
    pigment: ['#8c3c46', '#e96e51', '#ffc083', '#fff7df'],
    fin: '#c6533b',
  },
  {
    date: '7 / 16',
    name: 'あおい丸',
    fish: '鰤',
    size: 84,
    route: [
      [171, 215],
      [267, 197],
      [339, 112],
      [442, 153],
    ],
    pigment: ['#153c4c', '#367087', '#e6e5b6', '#f6fbfa'],
    fin: '#cda338',
  },
  {
    date: '7 / 20',
    name: '汐風丸',
    fish: '鱸',
    size: 59,
    route: [
      [171, 215],
      [295, 309],
      [394, 376],
      [434, 279],
    ],
    pigment: ['#27483d', '#457566', '#abc4b9', '#f9f5e1'],
    fin: '#596a60',
  },
  {
    date: '7 / 19',
    name: '潮路丸',
    fish: '金目鯛',
    size: 43,
    route: [
      [171, 215],
      [356, 407],
      [403, 241],
    ],
    pigment: ['#963c28', '#e86039', '#ff9a67', '#ffefd2'],
    fin: '#d43b2a',
  },
];
function seaMap(boat) {
  return art('sailing-chart' + boat, 512, 632, (g, w, h) => {
    const r = rng(221);
    g.fillStyle = '#fff7d1';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#b7e6e4';
    g.fillRect(25, 56, 462, 545);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#82c6cb', '#b7ce87', '#ebe1ac'][i];
      g.beginPath();
      g.moveTo(25, 56);
      g.lineTo(328 - i * 31, 56);
      for (let y = 56; y <= 590; y += 9)
        g.lineTo(196 + 100 * Math.cos(y * 0.017) + 43 * Math.sin(y * 0.06) + r(-9, 8) - i * 21, y);
      g.lineTo(25, 601);
      g.closePath();
      g.fill();
    }
    for (let j = 0; j < 10; j++) {
      g.fillStyle = '#43678145';
      g.fillRect(27 + j * 51, 57, 1.7, 544);
      g.fillRect(27, 60 + j * 60, 458, 1.7);
      text(g, '' + (j + 31), 12, 60 + j * 60, 10, '#536772');
    }
    for (let j = 0; j < 60; j++) text(g, '' + Math.floor(r(7, 45)), r(268, 473), r(64, 578), 12, '#397487');
    text(g, '凪 浦 港　　近 海 海 図', 114, 32, 21, '#355165', 184);
    text(g, 'NAGIURA   1:25000', 368, 621, 13, '#355165');
    g.strokeStyle = '#c55749';
    g.lineWidth = 4;
    g.setLineDash([8, 6]);
    const route = logbooks[boat].route;
    g.beginPath();
    g.moveTo(...route[0]);
    for (const p of route.slice(1)) g.lineTo(...p);
    g.stroke();
    g.setLineDash([]);
    for (const [x, y] of route) {
      g.beginPath();
      g.arc(x, y, 10, 0, tau);
      g.stroke();
    }
    text(g, '凪浦', 108, 215, 19, '#355165');
    g.translate(91, 485);
    g.strokeStyle = '#31576d';
    g.lineWidth = 1.83;
    g.beginPath();
    g.arc(0, 0, 38, 0, tau);
    g.stroke();
    for (let j = 0; j < 16; j++) {
      g.rotate(pi / 8);
      g.fillStyle = '#395e67';
      g.fillRect(-1, 32, 2, j % 4 === 0 ? 15 : 7);
    }
    for (let j = 0; j < 2; j++) {
      g.fillStyle = j === 0 ? '#bf5d48' : '#33526b';
      g.beginPath();
      g.moveTo(-8, 0);
      g.lineTo(0, -36);
      g.lineTo(8, 0);
      g.closePath();
      g.fill();
      g.rotate(pi);
    }
    text(g, 'N', 0, -54, 15, '#33526b');
  });
}
function photo(boat) {
  const entry = logbooks[boat];
  return art('catch-photo' + boat, 576, 406, (g, w, h) => {
    g.fillStyle = '#fffbe8';
    g.fillRect(0, 0, w, h);
    g.save();
    g.beginPath();
    g.rect(15, 14, w - 30, 318);
    g.clip();
    const sky = g.createLinearGradient(0, 14, 0, 184);
    sky.addColorStop(0, '#6fbfe0');
    sky.addColorStop(0.5, '#ddf5e8');
    sky.addColorStop(0.51, '#2688a5');
    sky.addColorStop(1, '#085b79');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const r = rng(541 + boat * 164);
    function poly(col, pts) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]);
      g.closePath();
      g.fill();
    }
    function oval(col, x, y, a, b, t = 0) {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, a, b, t, 0, tau);
      g.fill();
    }
    poly('#7eb4b2', [
      [0, 109],
      [0, 41],
      [39, 36],
      [85, 71],
      [163, 49],
      [255, 107],
    ]);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = '#d6f5ea90';
      g.fillRect(r(0, w), r(99, 182), r(7, 59), r(1, 4));
    }
    g.translate(278, 218);
    g.rotate([-0.19, 0.127, -0.088, 0.055][boat]);
    if (boat === 1) g.scale(-1, 0.811);
    for (let j = 0; j < 4; j++) {
      g.fillStyle = j % 2 ? '#c8935b' : '#daa36b';
      g.fillRect(-340, -94 + j * 78, 704, 74);
    }
    g.fillStyle = '#fbe6ac';
    g.fillRect(-287, 81, 630, 20);
    for (let j = 0; j < 71; j++) {
      g.fillStyle = '#9f4b38';
      g.fillRect(-244 + 8 * j, 82, 2, j % 5 ? 5 : 13);
    }
    oval('#7d5639a4', -3, 20, 224, 72);
    poly(entry.fin, [
      [132, 0],
      [241, -97],
      [213, -7],
      [247, 65],
    ]);
    poly(['#e27046', '#ffcf44', '#73917b', '#eb5e3a'][boat], [
      [143, 0],
      [237, -82],
      [205, -1],
      [238, 52],
    ]);
    for (let j = 0; j < 10; j++) {
      const peak = boat === 0 ? -113 + 2 * j : boat === 1 ? -90 + j * 2 : (j < 5 ? -102 : -88) + 3 * (j % 5);
      poly(entry.fin, [
        [-127 + j * 23, -49],
        [-111 + j * 22 + 11 * boat, peak],
        [-73 + j * 21, -41],
      ]);
    }
    poly(entry.fin, [
      [42, 41],
      [151, 78],
      [109, 23],
    ]);
    const scales = g.createLinearGradient(0, -76, 0, 66);
    [0.0, 0.4, 0.74, 1].forEach((p, j) => scales.addColorStop(p, entry.pigment[j]));
    g.fillStyle = scales;
    g.beginPath();
    g.moveTo(-208, 11);
    g.bezierCurveTo(-141, -117, 27, -89, 163, -16);
    g.lineTo(162, 11);
    g.bezierCurveTo(85, 15, -66, 134, -208, 11);
    g.fill();
    for (let j = 0; j < 53; j++) {
      let x = r(-106, 113),
        y = r(-44, 30) * (1 - 0.004 * x);
      oval(j % 3 === 0 ? '#fff1b7aa' : '#f4b774', x, y, 3.4, 2.4, 0.42);
    }
    if (boat === 1) {
      g.strokeStyle = '#f6c33b';
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(-143, -13);
      g.quadraticCurveTo(10, -22, 165, -3);
      g.stroke();
    }
    if (boat === 2) {
      for (let j = 0; j < 12; j++) oval('#274435', -94 + j * 17, r(-48, -24), 2.7, 3);
    }
    poly(entry.fin, [
      [-93, -9],
      [37, 32],
      [-39, 29],
    ]);
    oval('#6a2934', -152, -13, 17, 16);
    oval('#ffd35b', -152, -13, 14, 14);
    oval('#18363c', -151, -14, 11, 11);
    oval('white', -155, -19, 5, 4);
    g.strokeStyle = entry.pigment[0];
    g.lineWidth = 4;
    g.beginPath();
    g.arc(-151, -4, 48, -0.67, 1.2);
    g.stroke();
    g.restore();
    text(
      g,
      entry.date + '　' + entry.name + '　 ' + entry.fish + '　' + entry.size + ' cm',
      288,
      365,
      30,
      '#4c4039',
      526
    );
  });
}
function tideTable() {
  return art('tide-table', 256, 336, (g, w, h) => {
    g.fillStyle = '#fff8dc';
    g.fillRect(0, 0, w, h);
    text(g, '七月　潮汐表', 128, 29, 27, '#c2563a');
    text(g, '日　　満 潮　　干 潮', 126, 65, 18, '#395869');
    const tides = [
      '04:16    10:48',
      '04:58    11:25',
      '05:45    12:14',
      '06:32    12:58',
      '07:27    13:47',
      '08:21    14:36',
      '09:18    15:40',
      '10:03    16:38',
    ];
    for (let i = 0; i < 8; i++) {
      if (i === 3) {
        g.fillStyle = '#ffe3a0';
        g.fillRect(13, 82 + i * 31, 230, 30);
      }
      g.fillStyle = '#526d77';
      g.fillRect(12, 81 + i * 31, 232, 1.5);
      text(
        g,
        18 + i + '     ' + tides[i],
        126,
        96 + i * 31,
        19,
        i === 3 ? '#ac301b' : '#40566a',
        217,
        710,
        'center',
        'Consolas'
      );
    }
  });
}
function chartBoard(g, x, y, z, ry, boat) {
  const b = group(g, x, y, z, ry);
  b.rotation.order = 'YXZ';
  b.rotation.x = -0.2;
  box(b, teak, 0, 0, 0, 0.312, 0.385, 0.019, 0.01);
  sheet(b, seaMap(boat), 0, 0, 0.012, 0.29, 0.355);
  box(b, chrome, 0.053, 0.171, 0.019, 0.124, 0.042, 0.018, 0.009);
  ball(b, brass, 0.053, 0.182, 0.035, 0.016);
  return b;
}
function navigation(g, accent, boat, updates) {
  box(g, metal(0xc6d8d2), 0, 0.771, 0.557, 1.305, 0.594, 0.393, 0.021);
  box(g, teak, 0, 1.067, 0.497, 1.327, 0.065, 0.553, 0.018);
  box(g, iron, 0, 1.011, 0.277, 1.295, 0.081, 0.056, 0.007);
  for (let x of [-0.39, 0, 0.39]) {
    box(g, 0x8aa4a3, x, 0.752, 0.351, 0.366, 0.406, 0.023, 0.01);
    box(g, 0xd0ddd5, x, 0.752, 0.335, 0.344, 0.38, 0.015);
    box(g, chrome, x, 0.884, 0.31, 0.105, 0.019, 0.03, 0.006);
  }
  for (let i = 0; i < 2; i++) {
    const x = i === 0 ? 0.14 : -0.237;
    const screen = group(g, x, 1.268, 0.492, pi);
    screen.rotation.order = 'YXZ';
    screen.rotation.x = -0.145;
    box(screen, iron, 0, -0.124, 0, 0.127, 0.129, 0.081, 0.012);
    box(screen, 0x172c36, 0, 0, 0, 0.345, 0.26, 0.092, 0.022);
    box(screen, 0x405964, 0, 0, 0.046, 0.311, 0.224, 0.009, 0.006);
    socketPanel(screen, i);
    sheet(screen, display(i, boat), -0.016, 0, 0.052, 0.25, 0.189);
    for (let j = 0; j < 4; j++) {
      const y = 0.079 - 0.048 * j;
      cyl(screen, 0x142c39, 0.131, y, 0.054, 0.014, 0.009, 0.014, 16).rotation.x = pi / 2;
      cyl(screen, j === 0 ? 0xf29e34 : chrome, 0.131, y, 0.061, 0.012, 0.009, 0.011, 16).rotation.x = pi / 2;
      const fg = j === 0 ? 0xfff3d4 : 0x263f47;
      if (j === 0) {
        ring(screen, fg, 0.131, y, 0.0656, 0.006, 0.001, 0, 0, 17, 4, 1.68 * pi).rotation.z = 0.66 * pi;
        box(screen, fg, 0.131, y + 0.005, 0.0658, 0.0018, 0.009, 0.0008);
      } else if (j < 3) {
        box(screen, fg, 0.131, y, 0.0657, 0.013, 0.002, 0.0008);
        if (j === 1) box(screen, fg, 0.131, y, 0.0658, 0.002, 0.013, 0.0008);
      } else
        for (let k = -1; k <= 1; k++) box(screen, fg, 0.131, y + k * 0.004, 0.0659, 0.013, 0.0015, 0.0007);
    }
    for (let s of sides)
      for (let d of sides) ball(screen, chrome, s * 0.159, d * 0.113, 0.046, 0.0027, 0.0027, 0.0017, 6);
    label(screen, i ? 'S-50' : 'NR 09', null, '#d8e0d5', 0.011, -0.115, 0.05, 0.082, 0.017);
  }
  wheel(g, boat, updates);
  for (let [x, z] of [
    [0.535, 0.598],
    [0.524, 0.349],
  ]) {
    cyl(g, seal, x, 1.104, z, 0.067, 0.009, 0.068, 28);
    ring(g, chrome, x, 1.109, z, 0.062, 0.0042, pi / 2, 0, 28, 5);
  }
  thermos(g, 0.535, 1.109, 0.598, 0.85);
  for (let side of sides) {
    rod(g, iron, [0.535 + side * 0.058, 1.113, 0.598], [0.535 + side * 0.058, 1.172, 0.598], 0.0037);
  }
  ring(g, iron, 0.535, 1.171, 0.598, 0.058, 0.0037, pi / 2, 0, 26, 6);
  mug(g, 0.524, 1.109, 0.349, 0.054, g.parent, updates);
  chartBoard(g, -0.491, 1.297, 0.466, pi * 0.72, boat);
  box(g, chrome, -0.489, 1.109, 0.464, 0.204, 0.026, 0.059, 0.005).rotation.y = pi * 0.72;
  sheet(g, tideTable(), -0.602, 1.297, 0.118, 0.186, 0.247, pi / 2);
  box(g, 0xcdc6ac, -0.616, 1.297, 0.118, 0.024, 0.256, 0.209);
  box(g, chrome, -0.632, 1.199, 0.118, 0.021, 0.163, 0.149);
  box(g, brass, -0.595, 1.42, 0.19, 0.018, 0.051, 0.017, 0.003);
  ball(g, chrome, -0.585, 1.426, 0.19, 0.004);
  const print = group(g, 0.462, 1.661, 0.713);
  print.rotation.set(-0.117, 0, -0.087);
  box(print, 0xf9efce, 0, 0, 0, 0.258, 0.182, 0.003);
  sheet(print, photo(boat), 0, 0, -0.0019, 0.258, 0.182, pi);
  sheet(print, mailingCard(logbooks[boat]), 0, 0, 0.0019, 0.258, 0.182);
  box(g, 0xd7c084, 0.469, 1.75, 0.697, 0.091, 0.026, 0.007).rotation.x = -0.117;
  // A little silk omamori hung from the lower eyelet of the radio.
  ring(g, brass, -0.526, 1.87, 0.594, 0.012, 0.0027, 0, 0, 16, 5);
  const hook = live(g, -0.526, 1.86, 0.594);
  const charm = group(hook, 0, -0.053, 0);
  path(
    charm,
    0xf2ddaf,
    [
      [0, 0, 0],
      [-0.011, 0.027, 0],
      [-0.002, 0.055, 0.006],
      [0.003, 0.055, -0.006],
      [0.011, 0.027, 0],
      [0, 0, 0],
    ],
    0.0033,
    22,
    5
  );
  const ship = g.parent;
  updates.push((t) => {
    hook.rotation.x = -ship.rotation.x + 0.036 * Math.sin(t * 6.59 + 1.739 * boat);
    hook.rotation.z = -ship.rotation.z + 0.043 * Math.sin(t * 5.61 - boat);
    hook.rotation.y = 0.117 * Math.sin(t * 1.582 + boat);
  });
  box(charm, 0xa72c22, 0, -0.046, 0, 0.081, 0.122, 0.036, 0.013);
  for (let s of sides) label(charm, '守', null, '#ffe78e', 0, -0.04, 0.02 * s, 0.06, 0.073, s < 0 ? pi : 0);
  for (let s of sides) {
    const knot = group(charm, 0, 0, -0.018, pi);
    path(
      knot,
      0xffd071,
      [
        [0, 0, 0],
        [0.014 * s, 0.021, 0],
        [0.024 * s, 0.016, 0],
        [0.019 * s, 0.006, 0],
        [0, 0.005, 0],
      ],
      0.0028,
      15
    );
    for (let j = 0; j < 7; j++) box(knot, 0xefb049, 0.034 * s, -0.013 - j * 0.014, 0, 0.0021, 0.008, 0.003);
  }
  ball(charm, brass, 0, -0.116, 0, 0.01);
  for (let j = 0; j < 5; j++) rod(charm, 0xffc341, [0, -0.106, 0], [(j - 2) * 0.009, -0.189, 0], 0.004);
}
function fittings(g, accent) {
  // Overhead VHF with a clipped microphone and a fine spiral cord.
  const vhf = group(g, -0.394, 1.951, 0.531, pi);
  rearVHF(vhf);
  box(vhf, iron, 0, 0.083, 0, 0.417, 0.037, 0.203, 0.011);
  box(vhf, 0x263944, 0, 0, 0, 0.404, 0.143, 0.198, 0.02);
  box(vhf, 0x556975, 0, 0, 0.094, 0.375, 0.116, 0.021, 0.009);
  for (let j = 0; j < 8; j++) box(vhf, 0x24313c, -0.141 + j * 0.011, 0, 0.106, 0.006, 0.079, 0.007);
  label(vhf, '16   CH', '#093243', '#fabe4a', 0.001, 0.018, 0.108, 0.093, 0.045, 0, 0, true);
  for (let j = 0; j < 5; j++)
    box(vhf, j === 0 ? 0xe68a32 : 0x172d38, -0.041 + 0.021 * j, -0.027, 0.111, 0.013, 0.012, 0.01);
  for (let s of sides) {
    const x = 0.118 + s * 0.028;
    cyl(vhf, iron, x, 0, 0.119, 0.02, 0.032, 0.022).rotation.x = pi / 2;
    ball(vhf, enamel, x, 0.009, 0.136, 0.0038);
  }
  box(g, iron, -0.622, 1.88, 0.139, 0.092, 0.14, 0.079, 0.019);
  for (let j = 0; j < 4; j++) box(g, 0x0d2638, -0.571, 1.885 + 0.013 * j, 0.139, 0.013, 0.006, 0.051);
  cyl(vhf, iron, 0.166, -0.033, 0.11, 0.014, 0.026).rotation.x = pi / 2;
  const cord = [
    [0.166, -0.033, 0.121],
    [0.184, -0.038, 0.147],
  ];
  for (let j = 0; j < 140; j++) {
    const a = (tau * j) / 8,
      u = j / 139;
    cord.push([
      0.181 + 0.046 * u + 0.012 * Math.sin(a),
      -0.029 - 0.173 * Math.sin(u * 2.64),
      0.141 + 0.207 * u + 0.012 * Math.cos(a),
    ]);
  }
  cord.push([0.226, -0.076, 0.36], [0.224, -0.085, 0.39]);
  path(vhf, 0x192933, cord, 0.004, 201, 5);

  const board = group(g, -0.32, 0.909, 0.312, pi);
  box(board, metal(0x354e55), 0, 0, 0, 0.512, 0.15, 0.042, 0.011);
  const labels = art('switches', 1056, 58, (c) => {
    for (const [j, caption] of ['主電源', '無線', '航海灯', '作業灯', 'ポンプ', '予 備'].entries()) {
      c.fillStyle = '#183443';
      c.fillRect(12 + j * 176, 3, 152, 52);
      text(c, caption, 88 + j * 176, 29, 34, '#d9eedd', 133);
    }
  });
  sheet(board, labels, -0.0045, -0.056, 0.0217, 0.438, 0.024);
  for (let d of sides)
    for (let s of sides) {
      const x = 0.23 * s,
        y = 0.052 * d;
      cyl(board, chrome, x, y, 0.023, 0.006, 0.004, 0.006, 10).rotation.x = pi / 2;
      box(board, 0x2f4855, x, y, 0.0251, 0.009, 0.0017, 0.0008).rotation.z = x + y;
    }
  for (let j = 0; j < 6; j++) {
    let x = -0.187 + j * 0.073;
    box(board, iron, x, 0.018, 0.027, 0.04, 0.073, 0.012, 0.004);
    box(board, metal(j === 0 ? 0xc43629 : 0x293a42), x, 0.018, 0.04, 0.026, 0.047, 0.015, 0.005).rotation.x =
      j < 2 ? 0.2 : -0.22;
    box(board, 0xabcaca, x, 0.027, 0.048, 0.012, 0.0023, 0.004);
    ball(board, seal, x, -0.03, 0.022, 0.009, 0.009, 0.003, 9);
    ball(board, glow(j < 2 ? 0xff9954 : 0x83d3be), x, -0.03, 0.024, 0.005, 0.005, 0.004);
  }
  for (let s of sides) {
    const base = group(g, s * 0.476, 1.267, -1.18, pi);
    box(base, chrome, 0, -0.387, 0.017, 0.338, 0.029, 0.021, 0.005);
    for (let u of sides) ball(base, brass, 0.127 * u, -0.387, 0.028, 0.008);
    for (let j = 0; j < 4; j++)
      box(g, chrome, s * 0.703, 1.897 - j * 0.301, -0.483, 0.069, 0.037, 0.093, 0.011);
    // Reinforced pad eyes for both life rings.
    for (let u of sides) {
      path(
        g,
        0xeedab8,
        [
          [s * 0.733, 1.21, 0.24 + 0.118 * u],
          [s * 0.8, 1.283, 0.238 + 0.079 * u],
          [s * 0.85, 1.218, 0.244 + 0.071 * u],
        ],
        0.009,
        11,
        6
      );
    }
  }
  // Rubber footboard and teak threshold in the passage.
  box(g, 0x2a464c, 0.034, 0.484, -0.814, 0.682, 0.015, 0.356, 0.022);
  for (let i = 0; i < 10; i++) box(g, 0x486369, 0.038, 0.495, -0.969 + i * 0.034, 0.636, 0.009, 0.015);
  box(g, wood(0x6f4830), 0, 0.483, -1.102, 0.55, 0.043, 0.081, 0.007);
}
export function wheelhouse(p, accent, name, i, updates) {
  const g = group(p);
  // Small differences in glass tint also seed a different shower on every pane.
  box(g, wood(0x855039), 0, 0.426, -0.189, 1.412, 0.049, 1.96, 0.011);
  for (let j = 0; j < 9; j++)
    box(g, wood(j % 2 ? 0xb3794c : 0xc48858), (j - 4) * 0.148, 0.463, -0.182, 0.143, 0.032, 1.876);
  box(g, enamel, 0, 0.845, 0.774, 1.49, 0.78, 0.086, 0.015);
  box(g, metal(accent), 0, 0.887, 0.821, 1.467, 0.074, 0.013);
  label(g, name, null, '#204557', 0, 1.071, 0.824, 0.79, 0.175);
  for (let s of sides) {
    const f = group(g, s * 0.691, 0, 0);
    box(f, enamel, 0, 0.851, 0.151, 0.106, 0.793, 1.258, 0.017);
    box(f, metal(accent), s * 0.052, 0.888, 0.151, 0.015, 0.072, 1.248);
    box(f, chrome, 0, 1.229, 0.151, 0.133, 0.048, 1.292, 0.011);
    // Sliding side door stacked forward, leaving the aft half fully open
    box(f, chrome, 0, 2.067, -0.173, 0.101, 0.047, 1.952);
    for (let z of [-1.119, -0.482, 0.129, 0.76]) {
      box(f, enamel, 0, z < -0.3 ? 1.269 : 1.645, z, 0.083, z < -0.3 ? 1.704 : 0.853, 0.069, 0.008);
      box(f, seal, s * 0.042, 1.649, z, 0.011, 0.785, 0.032);
    }
    for (let z of [-0.179, 0.432]) {
      const pane = paint(0x80cfd9 + 0x010000 * (s * 7 + i * 2) + (z > 0 ? 5 : 0), 30, 0.11);
      sheet(f, pane, 0, 1.643, z, 0.597, 0.78, (s * pi) / 2);
    }
    box(f, chrome, 0, 0.519, -0.797, 0.108, 0.104, 0.622, 0.013);
    box(f, iron, 0, 0.575, -0.797, 0.04, 0.008, 0.57);
    path(
      f,
      chrome,
      [
        [0.057 * s, 1.063, -0.411],
        [0.107 * s, 1.087, -0.411],
        [0.107 * s, 1.271, -0.411],
        [0.057 * s, 1.292, -0.411],
      ],
      0.014
    );
    // Open the back bulkhead around two gasketed panes.
    box(g, enamel, s * 0.487, 0.864, -1.116, 0.413, 0.908, 0.079, 0.01);
    box(g, enamel, s * 0.487, 2.016, -1.116, 0.413, 0.187, 0.079, 0.01);
    for (let u of sides) {
      box(g, enamel, s * 0.487 + u * 0.184, 1.622, -1.116, 0.048, 0.621, 0.079, 0.006);
      box(g, seal, s * 0.487 + u * 0.15, 1.622, -1.116, 0.022, 0.611, 0.085, 0.005);
      box(g, seal, s * 0.487, 1.622 + u * 0.297, -1.116, 0.322, 0.029, 0.085, 0.006);
    }
    sheet(g, glass(0x77bac9, 0.233), s * 0.487, 1.621, -1.111, 0.286, 0.576, pi);
    box(g, chrome, s * 0.278, 1.252, -1.162, 0.031, 1.685, 0.041);
    // Vent louvres under window
    for (let j = 0; j < 4; j++) box(g, 0x748b89, s * 0.47, 1 - 0.045 * j, -1.169, 0.29, 0.018, 0.031);
  }
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.451;
    const a = group(g, x, 1.642, 0.72);
    a.rotation.x = -0.117;
    sheet(a, paint(0x42bfd4 + 0x461002 * j + 0x030001 * i, i === 0 ? 29 : 30, 0.101), 0, 0, 0, 0.446, 0.787);
    for (let s of sides) {
      box(a, seal, 0.213 * s, 0, 0.012, 0.018, 0.795, 0.041);
      box(a, metal(white), 0, 0.39 * s, 0.011, 0.468, 0.037, 0.066);
    }
    wiper(g, x, i, j, updates);
  }
  for (let x of [-0.226, 0.226]) rod(g, enamel, [x, 1.233, 0.774], [x, 2.052, 0.675], 0.026);
  box(g, ceiling(0xd9e5d4), 0, 2.097, -0.163, 1.659, 0.097, 2.056, 0.026);
  box(g, paint(accent, 37), 0, 2.176, -0.161, 1.772, 0.112, 2.208, 0.039);
  box(g, enamel, 0, 2.092, 0.892, 1.722, 0.081, 0.036, 0.011);
  box(g, iron, 0, 2.03, -0.3, 0.53, 0.034, 0.157);
  box(g, glow(0xfff6bd), 0, 2.005, -0.3, 0.46, 0.02, 0.115, 0.009);
  navigation(g, accent, i, updates);
  raincoat(p, updates, i);
  fittings(g, accent);
  pilotChair(g, i);
  lockers(g);
  lifeRing(g, -0.835, 1.02, 0.243, -pi / 2, 0.223, name, true);
  lifeRing(g, 0.835, 1.02, 0.247, pi / 2, 0.223, name, true);
}

// Swivelling vinyl pilot chair, with a slip pocket for the engine checklist.
function pilotChair(parent, i) {
  const p = group(parent, 0.135, 0, -0.362),
    seat = metal([0x286577, 0x88604a, 0x304a62, 0x8e6945][i]);
  const trim = metal([0x244755, 0x674030, 0x1e364f, 0x533e34][i]);
  const cord = metal([0x8cbdaf, 0xd8bb8b, 0xb6c3c8, 0xefc58a][i]);
  cyl(p, iron, 0, 0.491, 0, 0.138, 0.029, 0.127, 32);
  cyl(p, chrome, 0, 0.511, 0, 0.081, 0.042, 0.067, 28);
  cyl(p, iron, 0, 0.563, 0, 0.059, 0.108, 0.059, 22);
  cyl(p, chrome, 0, 0.634, 0, 0.043, 0.137, 0.043, 20);
  cyl(p, metal(0x8c9593), 0, 0.619, 0, 0.061, 0.019, 0.058);
  for (let j = 0; j < 6; j++) {
    const x = 0.107 * Math.cos((j * pi) / 3),
      z = 0.107 * Math.sin((j * pi) / 3);
    cyl(p, chrome, x, 0.509, z, 0.012, 0.011, 0.012, 6);
    cyl(p, seal, x, 0.515, z, 0.006, 0.01, 0.006, 10);
  }
  box(p, iron, 0, 0.703, 0, 0.286, 0.051, 0.236, 0.017);
  rod(p, chrome, [-0.092, 0.707, 0.041], [-0.217, 0.657, 0.083], 0.009, 0.009, 10);
  box(p, seal, -0.231, 0.653, 0.09, 0.067, 0.027, 0.052, 0.009).rotation.z = 0.262;
  for (let j of sides) {
    box(p, chrome, 0.121 * j, 0.724, 0, 0.024, 0.022, 0.268, 0.006);
    path(
      p,
      seal,
      [
        [j * 0.138, 0.714, -0.059],
        [j * 0.138, 0.725, -0.181],
        [j * 0.138, 0.756, -0.213],
        [j * 0.138, 0.924, -0.226],
      ],
      0.014,
      16,
      8
    );
    for (let v = 0; v < 2; v++) ball(p, chrome, 0.138 * j, 0.854 + v * 0.048, -0.238, 0.008, 0.008, 0.007, 9);
  }
  box(p, trim, 0, 0.773, 0, 0.39, 0.107, 0.327, 0.038);
  box(p, cord, 0, 0.797, 0.001, 0.393, 0.012, 0.331, 0.006);
  box(p, seat, 0, 0.813, 0.003, 0.389, 0.039, 0.326, 0.018);
  for (let j = -2; j <= 2; j++) box(p, seat, j * 0.065, 0.828, 0.009, 0.064, 0.025, 0.253, 0.012);
  const back = group(p, 0, 0.949, -0.164);
  back.rotation.x = -0.083;
  box(back, trim, 0, 0, 0, 0.381, 0.329, 0.08, 0.029);
  box(back, cord, 0, 0, 0.007, 0.384, 0.333, 0.013, 0.006);
  box(back, seat, 0, 0, 0.027, 0.381, 0.332, 0.041, 0.019);
  for (let j = -2; j <= 2; j++) box(back, seat, j * 0.065, 0.018, 0.047, 0.064, 0.253, 0.018, 0.009);
  // Piping and seam follow the corners instead of intersecting at the rim.
  const seam = [
    [-0.149, 0.144],
    [-0.167, 0.134],
    [-0.17, 0.114],
    [-0.17, -0.114],
    [-0.161, -0.134],
    [-0.142, -0.138],
    [0.137, -0.138],
    [0.158, -0.132],
    [0.17, -0.116],
    [0.17, 0.115],
    [0.166, 0.133],
    [0.149, 0.144],
  ];
  path(
    back,
    seat,
    seam.map(([x, y]) => [x, y, -0.04]),
    0.0036,
    60,
    6,
    true
  );
  for (let s of sides) {
    for (let k = 0; k < 13; k++) box(back, cord, s * 0.159, -0.11 + k * 0.018, -0.0404, 0.001, 0.008, 0.001);
    box(back, chrome, s * 0.093, 0.077, -0.044, 0.021, 0.057, 0.011, 0.004);
    ball(back, brass, s * 0.093, 0.098, -0.051, 0.004);
  }
  rod(back, chrome, [-0.102, 0.077, -0.057], [0.102, 0.077, -0.057], 0.007, 0.007, 10);
  box(back, metal(0x1b3743), 0, -0.067, -0.052, 0.224, 0.118, 0.023, 0.011);
  box(back, seat, 0, -0.069, -0.067, 0.225, 0.109, 0.017, 0.008);
  box(back, cord, 0, -0.019, -0.074, 0.219, 0.007, 0.008, 0.002);
  const paper = group(back, -0.019, -0.017, -0.054);
  paper.rotation.z = 0.052;
  box(paper, 0xffefd0, 0, 0.009, 0, 0.131, 0.113, 0.004);
  box(paper, 0x328595, 0, 0.045, -0.0024, 0.118, 0.006, 0.001);
  for (let j = 0; j < 5; j++)
    box(paper, 0x78908b, 0, 0.031 - 0.01 * j, -0.0023, j === 3 ? 0.08 : 0.103, 0.001, 0.001);
  rod(back, metal(i === 1 ? 0x5c8354 : 0xca553f), [0.068, -0.026, -0.057], [0.068, 0.052, -0.057], 0.006);
  rod(back, chrome, [0.068, 0.037, -0.057], [0.068, 0.043, -0.057], 0.007);
}

function lockers(g) {
  for (let x of [-0.39, 0, 0.39]) {
    for (let s of sides) {
      const u = x - 0.162;
      box(g, chrome, u, 0.753 + 0.123 * s, 0.317, 0.026, 0.06, 0.009, 0.003);
      cyl(g, iron, u - 0.008, 0.753 + 0.123 * s, 0.311, 0.005, 0.056, 0.005, 9);
      ball(g, seal, u + 0.006, 0.753 + 0.123 * s, 0.311, 0.0029);
    }
    for (let j = 0; j < 3; j++)
      box(g, metal(0x8da5a3), x, 0.609 + j * 0.027, 0.321, 0.222, 0.01, 0.013, 0.004);
  }
  for (let i = 0; i < 6; i++) {
    const x = 0.32 - 0.187 + i * 0.073;
    box(g, i % 2 ? 0x8f9c8e : 0xb5aa88, -x, 0.971, 0.288, 0.039, 0.008, 0.003);
  }
  // Port and starboard sills, rubber catches and brass lock plates.
  for (let s of sides) {
    box(g, chrome, 0.278 * s, 1.308, -1.185, 0.034, 0.122, 0.013, 0.007);
    ball(g, iron, 0.278 * s, 1.28, -1.193, 0.0065, 0.0065, 0.004, 8);
    rod(g, brass, [0.278 * s, 1.326, -1.186], [0.278 * s, 1.326, -1.218], 0.011);
    rod(g, seal, [0.278 * s, 1.326, -1.216], [0.354 * s, 1.33, -1.216], 0.011, 0.008);
    box(g, metal(0x566c77), 0.699 * s, 1.896, -0.985, 0.019, 0.022, 0.221, 0.005);
    box(g, iron, 0.701 * s, 0.551, -0.815, 0.028, 0.021, 0.415);
  }
}
