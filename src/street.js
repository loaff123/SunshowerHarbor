import {
  V,
  pi,
  tau,
  group,
  box,
  ball,
  cyl,
  rod,
  ring,
  path,
  triangle,
  sheet,
  skin,
  revolve,
  metal,
  rust,
  glass,
  cement,
  wood,
  paint,
  rope,
  glow,
  art,
  label,
  text,
  white,
  brass,
  iron,
  sides,
  rng,
} from './model.js';
import { coil, bucket, stack } from './fittings.js';
import { plant } from './architecture.js';
import { H } from './quay.js';
import { lighting } from './lanterns.js';
import { winch } from './hoist.js';

const seaworn = rust(0x64797b),
  dark = 0x283b42,
  zinc = metal(0x96afac),
  orange = rust(0xcf632b),
  jade = metal(0x1c6868);

// The labels are painted on a curved surface. Each drink has its own
// silhouette, and all eight wrappers are reused on the two cold machines.
const flavours = [
  [0x238396, '凪', 'SODA', '#89d9ce'],
  [0x497c53, '茶', 'GREEN', '#b5d263'],
  [0xec823a, 'みかん', 'CITRUS', '#f7c141'],
  [0xd3412f, '潮', 'COLA', '#ff8960'],
  [0x764735, '珈琲', 'COFFEE', '#eeb06c'],
  [0x549aca, '水', 'SPRING', '#bfeaed'],
  [0xc5ac41, 'ゆず', 'YUZU', '#ffe472'],
  [0x2f596d, '麦', 'MUGI', '#92bed3'],
];
function drinkArt(id) {
  return art('harbour-soda-' + id, 176, 218, (g, w, h) => {
    const [t, name, tag, rim] = flavours[id],
      cream = '#fff4cc';
    const base = '#' + t.toString(16).padStart(6, '0');
    const disc = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, tau);
      g.fill();
    };
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    g.fillStyle = rim;
    g.fillRect(0, 8, w, 9);
    g.fillRect(0, h - 19, w, 8);
    disc(88, 83, 57, cream);
    if (id === 1 || id === 7) {
      g.fillStyle = rim;
      for (let i = -1; i < 2; i++) {
        g.beginPath();
        g.ellipse(136 + i * 7, 150 - i * 14, 18, 6, -0.61 * i, 0, tau);
        g.fill();
      }
    } else if (id === 2 || id === 6) {
      disc(38, 131, 25, rim);
      disc(38, 131, 20, cream);
      for (let j = 0; j < 7; j++) {
        g.fillStyle = rim;
        g.beginPath();
        g.moveTo(38, 131);
        g.arc(38, 131, 18, j * 0.898, j * 0.898 + 0.79);
        g.fill();
      }
    } else {
      for (let j = 0; j < 3; j++) {
        disc(16 + 135 * (j % 2), 57 + 42 * j, 6 + j * 1.5, rim);
        disc(16 + 135 * (j % 2), 57 + 42 * j, 4 + j * 1.5, base);
      }
      if (id !== 4) {
        g.strokeStyle = rim;
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(-3, 126);
        g.bezierCurveTo(23, 112, 53, 154, 91, 132);
        g.bezierCurveTo(130, 110, 148, 140, 186, 125);
        g.stroke();
      }
    }
    text(g, name, 87, 83, name.length === 1 ? 81 : 47, base, 109, 850);
    text(g, tag, 88, 173, 26, cream, 144, 780);
    // A sliver of sky from the glass above the row.
    g.fillStyle = '#fffdeb48';
    g.fillRect(20, 0, 6, h);
  });
}
function displayRack(p, flavour) {
  const rows = flavour
    ? [
        [7, 7, 5, 1, 1, 6, 2, 2],
        [4, 4, 4, 3, 3, 0, 0, 5],
        [5, 1, 1, 6, 2, 0, 0, 0],
      ]
    : [
        [5, 5, 0, 0, 6, 6, 3, 4],
        [2, 2, 5, 1, 1, 7, 7, 4],
        [3, 4, 4, 0, 0, 0, 6, 2],
      ];
  const r = rng(235 + flavour);
  for (let j = 0; j < 3; j++) {
    const y = 1.231 + j * 0.266;
    box(p, dark, 0, y - 0.054, 0.503, 0.995, 0.062, 0.066);
    box(p, metal(0xbecfcb), 0, y - 0.088, 0.522, 0.993, 0.008, 0.031);
    box(p, glow(0xfff0a7), 0, y + 0.185, 0.512, 0.969, 0.008, 0.033);
    for (let i = 0; i < 8; i++) {
      const id = rows[j][i],
        col = flavours[id][0];
      const x = (i - 3.5) * 0.119;
      const can = group(p, x, y - 0.02, 0.508, r(-0.156, 0.159));
      const pet = [1, 2, 5, 7].includes(id),
        h = pet ? 0.142 : id === 4 ? 0.127 : 0.163;
      const pattern = drinkArt(id);
      const silver = metal(0xb7c6bd);
      cyl(can, silver, 0, 0.004, 0, 0.039, 0.014, 0.0419, 20);
      cyl(can, metal(col), 0, h * 0.5, 0, 0.041, h, 0.041, 20);
      if (pet) {
        cyl(can, metal(0x97c8bb), 0, h + 0.017, 0, 0.041, 0.036, 0.019, 16);
        cyl(can, white, 0, h + 0.037, 0, 0.022, 0.011, 0.022, 16);
        cyl(can, metal(id === 2 ? 0x88a44f : col), 0, h + 0.046, 0, 0.024, 0.011, 0.024, 16);
      } else {
        cyl(can, silver, 0, h + 0.003, 0, 0.042, 0.009, 0.041, 20);
        ring(can, zinc, 0, h + 0.009, 0, 0.036, 0.003, pi / 2, 0, 16, 4);
      }
      skin(
        can,
        pattern,
        [0.012, h - 0.004].map((height) =>
          Array.from({ length: 11 }, (_, k) => {
            const a = (k - 5) * 0.235;
            return [0.042 * Math.sin(a), height, 0.042 * Math.cos(a)];
          })
        )
      );
      const sold = j === 1 && i === (flavour ? 2 : 4);
      const lamp = glow(sold ? 0xed8257 : id === 4 ? 0xffc06d : 0x73d8d4);
      box(p, iron, x, y - 0.056, 0.542, 0.087, 0.034, 0.018, 0.007);
      box(p, lamp, x, y - 0.056, 0.554, 0.071, 0.022, 0.013, 0.006);
      box(p, sold ? 0x693b36 : 0xbff3df, x, y - 0.056, 0.561, 0.037, 0.005, 0.002);
      for (let s of sides) box(p, zinc, x + s * 0.043, y - 0.009, 0.543, 0.003, 0.024, 0.005);
    }
  }
}
function controls(p, flavour) {
  box(p, metal(0x9f392f), 0.54, 0.664, 0.446, 0.011, 0.711, 0.018, 0.004);
  box(p, dark, 0.376, 0.527, 0.46, 0.228, 0.12, 0.057, 0.012);
  box(p, zinc, 0.376, 0.512, 0.489, 0.196, 0.036, 0.014, 0.006);
  box(p, iron, 0.376, 0.524, 0.499, 0.166, 0.009, 0.011, 0.003);
  box(p, metal(0x772d29), 0.408, 0.354, 0.449, 0.215, 0.127, 0.037, 0.011);
  box(p, iron, 0.408, 0.352, 0.469, 0.183, 0.1, 0.014, 0.011);
  box(p, metal(0xbbbab1), 0.408, 0.358, 0.481, 0.136, 0.063, 0.016, 0.009).rotation.x = 0.183;
  box(p, metal(0xc0b8a4), 0.414, 0.679, 0.496, 0.121, 0.032, 0.042, 0.007).rotation.z = -0.38;
  cyl(p, metal(0xdc602c), 0.488, 0.655, 0.496, 0.033, 0.041, 0.031).rotation.x = pi / 2;
  cyl(p, zinc, 0.516, 0.93, 0.487, 0.026, 0.046, 0.026).rotation.x = pi / 2;
  box(p, iron, 0.516, 0.93, 0.511, 0.005, 0.025, 0.006);
  const strip = art('cold-advert' + flavour, 600, 97, (g, w, h) => {
    g.fillStyle = flavour ? '#ffda92' : '#d6f4ee';
    g.fillRect(0, 0, w, h);
    g.fillStyle = flavour ? '#de672b' : '#41859b';
    g.beginPath();
    g.arc(62, 48, 38, 0, tau);
    g.fill();
    text(g, flavour ? '果' : '凪', 62, 47, 52, '#fff9d8');
    text(g, flavour ? 'み か ん 日 和' : '潮 風 サ イ ダ ー', 297, 49, 49, '#285563', 326);
    text(g, '120 円', 531, 51, 38, '#ae422b', 117);
  });
  sheet(p, strip, -0.184, 0.713, 0.45, 0.612, 0.099);
  box(p, metal(0xafc1be), -0.075, 0.609, 0.506, 0.715, 0.013, 0.018);
  box(p, iron, -0.075, 0.452, 0.521, 0.733, 0.013, 0.041);
  label(p, '取 出 口', null, '#f1f3dc', -0.076, 0.526, 0.507, 0.122, 0.036);
  for (let j = 0; j < 6; j++) box(p, 0x7b2922, -0.164, 0.383 - 0.019 * j, 0.444, 0.625, 0.009, 0.005);
  for (let s of sides) {
    for (let k = 0; k < 3; k++)
      cyl(p, zinc, 0.552 * s, 0.355 + 1.624 * k * 0.5, 0.443, 0.012, 0.01, 0.012, 8).rotation.x = pi / 2;
  }
}
function vending(root, x, z, ry, flavour) {
  const p = group(root, x, H, z, ry);
  const red = metal(flavour ? 0xc4472f : 0xca352c),
    trim = metal(0xf5e7c8),
    plexi = glow(0xfff7cb);
  for (let s of sides) {
    box(p, cement(0x8e9991), s * 0.431, 0.071, 0, 0.257, 0.143, 0.983, 0.021);
    box(p, iron, s * 0.431, 0.17, 0, 0.155, 0.082, 0.737);
  }
  box(p, red, 0, 1.185, 0, 1.266, 2.071, 0.785, 0.052);
  box(p, 0x7f291f, 0, 1.198, 0.389, 1.207, 1.924, 0.042, 0.018);
  box(p, red, 0, 1.22, 0.419, 1.183, 1.882, 0.047, 0.012);
  box(p, trim, 0, 1.53, 0.451, 1.067, 1.052, 0.039, 0.016);
  box(p, plexi, 0, 1.58, 0.473, 0.982, 0.853, 0.017);
  displayRack(p, flavour);
  sheet(p, glass(0xafdee6, 0.079), 0, 1.562, 0.567, 0.989, 0.901);
  controls(p, flavour);
  box(p, sealColor(), 0.357, 0.773, 0.457, 0.291, 0.373, 0.04, 0.014);
  label(p, '¥ 120', '#1b3f43', '#9afa9d', 0.355, 0.888, 0.479, 0.212, 0.076, 0, 0, true);
  cyl(p, zinc, 0.369, 0.725, 0.522, 0.087, 0.087, 0.085, 20).rotation.x = pi / 2;
  box(p, iron, 0.369, 0.725, 0.568, 0.101, 0.021, 0.014);
  box(p, iron, -0.075, 0.513, 0.46, 0.758, 0.264, 0.066, 0.016);
  box(p, 0x4d5b5c, -0.075, 0.526, 0.499, 0.692, 0.175, 0.013, 0.005);
  label(p, 'つ め た い', '#186c81', '#f3fbeb', -0.187, 0.885, 0.457, 0.592, 0.144);
  label(p, flavour ? '凪 サ イ ダ ー' : '潮 風 商 店', null, '#fff8db', 0, 2.116, 0.452, 0.947, 0.117);
  for (const s of sides) {
    const side = group(p, 0.636 * s, 1.236, 0, (s * pi) / 2);
    const mark = art('soda', 232, 458, (g, w, h) => {
      g.fillStyle = '#fff6ca';
      g.beginPath();
      g.arc(116, 110, 76, 0, tau);
      g.fill();
      g.fillStyle = '#c43622';
      g.beginPath();
      g.arc(116, 95, 54, 0, tau);
      g.fill();
      text(g, '凪', 115, 94, 87, '#fff6da');
      for (let j = 0; j < 4; j++) text(g, 'サイダー'[j], 115, 225 + j * 61, 62, '#fff3ce');
    });
    sheet(side, mark, 0, 0, 0, 0.627, 1.349);
    for (let j = 0; j < 5; j++) box(side, 0x893022, 0, -0.752 - j * 0.033, 0.004, 0.417, 0.011, 0.009);
  }
  for (let s of sides) {
    cyl(p, seaworn, s * 0.708, 1.253, -0.313, 0.039, 2.497);
    rod(p, seaworn, [s * 0.708, 1.914, -0.31], [s * 0.708, 2.308, 0.539], 0.032);
  }
  const hood = group(p, 0, 2.389, 0.073);
  hood.rotation.x = 0.197;
  for (let j = 0; j < 7; j++)
    box(hood, rust(j % 2 ? 0xb54e33 : 0xf0e4c6), (j - 3) * 0.234, 0.019, 0, 0.235, 0.066, 1.35, 0.005);
  box(hood, rust(0x853d2e), 0, 0.004, 0.674, 1.695, 0.108, 0.055);
  return p;
}
function sealColor() {
  return metal(0x34484a);
}
function board(root, x, z, ry) {
  const a = group(root, x, H, z, ry);
  for (let s of sides) {
    cyl(a, seaworn, s * 0.849, 0.824, 0, 0.038, 1.642);
    cyl(a, cement(0x868e87), s * 0.849, 0.089, 0, 0.094, 0.178);
  }
  box(a, rust(0x834432), 0, 1.36, 0, 2.189, 1.086, 0.079, 0.013);
  const chart = art('port-sign', 768, 369, (g, w, h) => {
    g.fillStyle = '#fce7b6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#24556a';
    g.fillRect(0, 0, w, 194);
    text(g, '凪　浦　港', 384, 77, 95, '#fbf6d8');
    text(g, 'N A G I U R A   •   P O R T', 384, 156, 25, '#f7efd4');
    text(g, '注意落水', 434, 283, 92, '#a04930', 493);
    g.fillStyle = '#bb4c32';
    g.beginPath();
    g.moveTo(96, 211);
    g.lineTo(164, 337);
    g.lineTo(26, 337);
    g.fill();
    text(g, '!', 96, 296, 91, '#fff6d6');
    const r = rng(7);
    for (let i = 0; i < 830; i++) {
      g.fillStyle = r.pick(['#a472503b', '#fdf3dd4d', '#85563533']);
      g.fillRect(r(0, w), r(0, h), r(1, 10), r(1, 4));
    }
    for (let j = 0; j < 33; j++) {
      g.fillStyle = '#9c653753';
      g.fillRect(r(0, w), r(0, 18), r(1, 7), r(2, 104));
    }
  });
  for (let s of sides) {
    sheet(a, chart, 0, 1.362, 0.044 * s, 2.092, 0.99, s === 1 ? 0 : pi);
    for (let y of [0.927, 1.78]) ball(a, brass, s * 0.847, y, 0.049, 0.027);
  }
}
// The two dip nets are propped beside the rain pipes. The direction from the
// rubber foot to the centre of the hoop sets both rake and sideways lean.
function scoop(root, x, z, cx, cz, side) {
  const p = group(root, x, H + 0.009, z);
  const centre = V(cx - x, 1.879, cz - z),
    height = centre.length();
  p.quaternion.setFromUnitVectors(V(0, 1, 0), centre.normalize());
  const rim = group(p, 0, height, 0),
    r = 0.282;
  const ferrule = metal(0x899d9b),
    brass = metal(0xb48c50),
    black = 0x283641;
  const grip = side === 1 ? 0x354d56 : 0x984833;
  const pole = wood(side === 1 ? 0xba7741 : 0xd6a261);
  const top = height - r;
  cyl(p, pole, 0, (top - 0.073) / 2 + 0.032, 0, 0.026, top - 0.073, 0.021, 15);
  cyl(p, black, 0, 0.018, 0, 0.034, 0.036, 0.033, 16);
  cyl(p, grip, 0, 0.149, 0, 0.031, 0.227, 0.031, 16);
  for (let j = 0; j <= 13; j++) ring(p, black, 0, 0.037 + j * 0.017, 0, 0.03, 0.0023, pi / 2, 0, 16, 5);
  for (let y of [0.268, 0.783, 0.829, top - 0.111])
    cyl(p, y < 0.5 ? brass : ferrule, 0, y, 0, 0.029, 0.021, 0.029, 15);
  cyl(p, grip, 0, 0.806, 0, 0.028, 0.034, 0.028, 16);
  cyl(p, zinc, 0, top - 0.062, 0, 0.027, 0.11, 0.032, 18);
  box(p, ferrule, 0, top - 0.022, 0, 0.092, 0.073, 0.058, 0.015);
  for (let s of sides) {
    ball(p, brass, s * 0.024, top - 0.027, 0.03, 0.008, 0.008, 0.004, 9);
    path(
      p,
      zinc,
      [
        [0, top - 0.047, 0],
        [s * 0.054, top - 0.013, 0],
        [s * 0.118, top + 0.025, 0],
      ],
      0.009,
      10,
      7
    );
  }
  ring(rim, zinc, 0, 0, 0, r, 0.014, 0, 0, 52, 9);
  const count = 22,
    rows = 12;
  // Both helical families share the same nodes at every row. Gravity pulls
  // the bottom seam down while the upper part keeps its open circular shape.
  function meshPoint(i, j) {
    const a = (i * tau) / count,
      v = j / rows,
      t = v * pi * 0.5;
    const radius = r * Math.cos(t * 0.964) * (1 + 0.066 * Math.cos(a * 3 + 0.39) * v);
    return [
      radius * Math.cos(a) + side * 0.041 * v * v,
      radius * Math.sin(a) - 0.258 * v * v,
      0.369 * Math.sin(t * 0.885) + v * (1 - v) * 0.056 * Math.sin(a * 3),
    ];
  }
  const thread = side === 1 ? 0x437f7c : 0x476879;
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count;
    const lashing = group(rim);
    lashing.rotation.z = a;
    ring(lashing, rope(0xe3c28b), r, 0, 0, 0.015, 0.0047, pi / 2, 0, 12, 5);
    for (let s of sides) {
      const pts = Array.from({ length: rows + 1 }, (_, j) => meshPoint(i + s * j * 0.5, j));
      path(rim, s === 1 ? thread : 0x71938b, pts, 0.00327, 35, 4);
    }
    for (let j = 1; j <= rows - 2; j++)
      ball(rim, thread, ...meshPoint(i + (j % 2) * 0.5, j), 0.0044, 0.0047, 0.0048, 5);
  }
  const [u, v, w] = meshPoint(0, rows);
  ball(rim, thread, u - 0.014, v, w, 0.023, 0.017, 0.012);
  path(
    rim,
    thread,
    [
      [u - 0.011, v, w],
      [u - 0.019, v - 0.029, w - 0.004],
      [u - 0.022, v - 0.042, w + 0.008],
    ],
    0.006,
    9,
    5
  );
  // Small peg through the hoop, fixed to the corrugated face.
  const contact = V(side * (r - 0.034), height - 0.034, 0)
    .applyQuaternion(p.quaternion)
    .add(p.position);
  const post = group(root, contact.x, contact.y, contact.z);
  const back = -7.606 - contact.z;
  box(post, ferrule, 0, 0, back, 0.072, 0.144, 0.068, 0.006);
  rod(post, zinc, [0, 0, back], [0, 0, 0.057], 0.013, 0.013, 12);
  rod(post, zinc, [0, -0.005, 0.053], [side * 0.03, 0.046, 0.053], 0.013, 0.012, 12);
  for (let s of sides) ball(post, brass, 0, s * 0.051, back + 0.036, 0.008);
}
// A cast iron grate stands just proud of the puddles, on a dark recessed
// plate. The slots are actual spaces between the bars.
function gully(root, x, z) {
  const p = group(root, x, H, z, 0.04 * Math.sin(3 * x));
  const ironwork = paint(0x536361, 49),
    rim = paint(0x758178, 49);
  cyl(p, 0x1d343c, 0, 0.003, 0, 0.339, 0.009, 0.338, 44);
  ring(p, ironwork, 0, 0.006, 0, 0.331, 0.009, pi / 2, 0, 44, 6);
  revolve(
    p,
    ironwork,
    0,
    0,
    0,
    [
      [0.329, 0],
      [0.329, 0.011],
      [0.322, 0.015],
      [0.279, 0.015],
      [0.268, 0.009],
      [0.268, 0],
    ],
    44
  );
  ring(p, rim, 0, 0.016, 0, 0.276, 0.006, pi / 2, 0, 44, 5);
  for (let s of sides) {
    box(p, ironwork, 0, 0.008, 0.16 * s, 0.443, 0.008, 0.023);
    for (let j = 0; j < 2; j++) {
      let q = group(p, 0, 0, 0, ((0.5 + j) * pi) / 2 + (s > 0 ? pi : 0));
      cyl(q, 0x263838, 0, 0.016, 0.301, 0.021, 0.004, 0.021, 13);
      cyl(q, rim, 0, 0.018, 0.301, 0.014, 0.004, 0.014, 6);
      box(q, iron, 0, 0.0202, 0.301, 0.021, 0.0009, 0.003);
    }
  }
  const hub = 0.094;
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.057;
    const end = Math.sqrt(0.271 ** 2 - x * x),
      start = Math.sqrt(Math.max(0, hub ** 2 - x * x));
    if (!start) box(p, ironwork, x, 0.011, 0, 0.025, 0.013, 2 * end, 0.003);
    else
      for (let s of sides)
        box(p, ironwork, x, 0.011, (s * (start + end)) / 2, 0.025, 0.013, end - start, 0.003);
  }
  cyl(p, ironwork, 0, 0.011, 0, hub, 0.019, hub, 30);
  ring(p, rim, 0, 0.02, 0, 0.09, 0.0031, pi / 2, 0, 28, 5);
  ball(p, rim, 0.011, 0.02, -0.011, 0.051, 0.0035, 0.024, 17);
  triangle(p, rim, [-0.012, 0.022, -0.011], [-0.061, 0.022, -0.037], [-0.061, 0.022, 0.011]);
  ball(p, iron, 0.04, 0.023, -0.016, 0.006, 0.001, 0.006, 7);
  path(
    p,
    rim,
    [
      [-0.066, 0.022, 0.033],
      [-0.027, 0.022, 0.027],
      [0.026, 0.022, 0.043],
      [0.064, 0.022, 0.037],
    ],
    0.004,
    18,
    5
  );
}
export function street(root, updates, drips) {
  vending(root, -10.931, -0.704, 1.159, 1);
  vending(root, 7.636, -7.371, -0.233, 0);
  plant(root, -11.013, H, 0.231, 0.88);
  plant(root, 6.775, H, -7.182, 0.73);
  board(root, -10.479, 5.443, 0.954);
  board(root, 10.556, -6.973, -0.101);
  lighting(root, drips);
  winch(root, updates);
  scoop(root, -4.27, -7.089, -4.551, -7.409, 1);
  scoop(root, 1.44, -7.091, 1.648, -7.371, -1);
  bucket(root, 1.072, H, -6.762, 0xc95c28);
  for (let [x, z, h, b, a] of [
    [-3.226, -6.937, 3, false, 0.186],
    [-2.43, -6.845, 1, true, -0.12],
    [-0.343, -6.676, 3, false, 0.069],
    [2.125, -6.903, 2, false, -0.094],
    [2.981, -7.016, 1, true, 0.134],
    [-9.172, 0.803, 3, false, 0.03],
    [-9.247, 1.474, 2, true, -0.119],
    [-8.453, 1.365, 1, true, 0.074],
    [-10.824, 6.836, 3, true, 0.306],
    [-10.063, 7.157, 2, false, -0.133],
    [-9.446, 7.711, 1, false, -0.104],
  ])
    stack(root, x, H + 0.004, z, h, b, a, 1);
  bucket(root, -10.921, H, 7.708, 0xca482a);
  bucket(root, -9.88, H, -0.81, 0xe0a257, 0.869);
  coil(root, -6.273, H, 7.548, 0.378, 5, 0xde7026);
  coil(root, -10.126, H, 4.008, 0.322, 4, 0xb3844a);
  coil(root, 4.833, H, -6.97, 0.265, 4);
  for (const [x, z] of [
    [-8.418, 3.624],
    [-6.827, -0.819],
    [-8.545, 6.728],
    [0.604, -6.59],
    [8.63, -6.687],
  ])
    gully(root, x, z);
}
