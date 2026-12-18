// The front windscreen looks over the backs of the instruments. Connections
// stay in the space between the angled cases and the teak console.
import {
  pi,
  tau,
  sides,
  group,
  box,
  ball,
  cyl,
  rod,
  path,
  sheet,
  metal,
  art,
  text,
  iron,
  brass,
} from './model.js';
const black = 0x142934,
  bead = metal(0x9aacaa);
function dataPlate(type) {
  return art('serial' + type, 432, 148, (c, w, h) => {
    c.fillStyle = '#e0e4ca';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#23505e';
    c.fillRect(0, 0, w, 44);
    const product = ['NR-09    RADAR', 'S-50    FISH FINDER', 'MX-16    VHF'][type];
    text(c, product, 154, 22, 34, '#ecf0d9', 287, 800);
    text(c, '12V', 385, 22, 26, '#eeb647', 66, 800);
    text(c, ['航海用レーダー', '魚群探知機', '国際ＶＨＦ無線'][type], 109, 78, 30, '#354449', 198);
    text(c, '凪浦電機', 94, 119, 25, '#354449', 169);
    let x = 229;
    for (let i = 0; i < 45; i++) {
      const d = (((i + 3) * (type + 7)) % 5) + 1;
      if (i % 2 === 0) c.fillRect(x, 57, d + 1, 43);
      x += d + 1;
    }
    text(c, 'No. ' + [125987, 202763, 245672][type], 313, 120, 23, '#455458', 187, 700, 'center', 'Consolas');
  });
}
function vents(p, x, y, w, h) {
  box(p, black, x, y, 0, w + 0.009, h + 0.008, 0.005, 0.003);
  for (let j = 0; j < 5; j++) {
    const slat = box(p, 0x384d58, x, y + ((j - 2) * h) / 5, 0.003, w, 0.0038, 0.0036);
    slat.rotation.x = 0.379;
  }
}
export function socketPanel(screen, type) {
  const b = group(screen, 0, 0, -0.046, pi);
  for (let s of sides) {
    vents(b, s * 0.066, 0.064, 0.114, 0.038);
    for (let u of sides) {
      cyl(b, bead, s * 0.148, u * 0.097, 0.001, 0.005, 0.003, 0.005, 9).rotation.x = pi / 2;
      box(b, black, s * 0.148, u * 0.097, 0.003, 0.007, 0.0013, 0.001).rotation.z = 0.6 * s;
    }
  }
  box(b, iron, 0.059, -0.016, 0.003, 0.13, 0.054, 0.006, 0.003);
  sheet(b, dataPlate(type), 0.059, -0.016, 0.0065, 0.121, 0.042);
  box(b, 0x2a404b, -0.071, -0.017, 0.004, 0.104, 0.063, 0.009, 0.003);
  for (let i = 0; i < 2; i++) {
    const x = -0.096 + i * 0.051,
      dx = 0.015 + i * 0.026;
    cyl(b, black, x, -0.016, 0.011, 0.019, 0.015, 0.019, 12).rotation.x = pi / 2;
    cyl(b, i ? brass : bead, x, -0.016, 0.023, 0.016, 0.011, 0.016, 8).rotation.x = pi / 2;
    cyl(b, i ? 0x196675 : 0x293d45, x, -0.016, 0.034, 0.011, 0.016, 0.009, 12).rotation.x = pi / 2;
    for (let k = 0; k < 3; k++)
      cyl(b, black, x, -0.016, 0.042 + k * 0.004, 0.0095, 0.002, 0.0095, 10).rotation.x = pi / 2;
    const y = -0.151,
      z = 0.089;
    path(
      b,
      i ? 0x162c31 : 0x314954,
      [
        [x, -0.016, 0.043],
        [x, -0.017, 0.064],
        [x + dx * 0.36, -0.029, 0.092],
        [x + dx, -0.068, 0.101],
        [x + dx, -0.111, 0.094],
        [x + dx, y - 0.003, z],
      ],
      i ? 0.0058 : 0.005,
      18,
      6
    );
    const collar = group(b, x + dx, y, z);
    collar.rotation.x = -0.145;
    cyl(collar, black, 0, 0.001, 0, 0.019, 0.007, 0.018, 12);
    cyl(collar, bead, 0, 0.005, 0, 0.012, 0.004, 0.011, 12);
  }
}
export function rearVHF(vhf) {
  const b = group(vhf, 0, 0, -0.099, pi);
  vents(b, 0.079, 0.011, 0.14, 0.051);
  sheet(b, dataPlate(2), -0.068, 0.003, 0.001, 0.115, 0.039);
  for (let s of sides) ball(b, bead, 0.176 * s, 0.043, 0.001, 0.004);
  cyl(b, bead, -0.149, -0.021, 0.008, 0.013, 0.018, 0.013, 12).rotation.x = pi / 2;
  rod(b, black, [-0.149, -0.021, 0.012], [-0.149, -0.021, 0.037], 0.009);
  path(
    b,
    black,
    [
      [-0.149, -0.021, 0.033],
      [-0.147, -0.012, 0.052],
      [-0.136, 0.023, 0.058],
      [-0.134, 0.082, 0.057],
      [-0.134, 0.103, 0.056],
    ],
    0.005,
    17,
    6
  );
}
// A tiny personal note on the reverse of a fishing photograph.
export function mailingCard(entry) {
  return art('postcard' + entry.name, 644, 456, (c, w, h) => {
    c.fillStyle = '#fff4d6';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#a4a390';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(316, 54);
    c.lineTo(316, 407);
    for (let j = 0; j < 3; j++) {
      c.moveTo(355, 244 + j * 57);
      c.lineTo(596, 244 + j * 57);
    }
    c.stroke();
    text(c, '凪浦漁協', 423, 214, 33, '#445765', 148);
    text(c, entry.name + '　船長様', 473, 272, 32, '#415065', 232);
    text(c, 'N A G I U R A     •     P O S T', 476, 385, 18, '#a2694c', 266);
    c.fillStyle = '#589d9a';
    c.fillRect(515, 32, 92, 115);
    c.fillStyle = '#fef2ce';
    c.beginPath();
    c.arc(554, 91, 31, 0, tau);
    c.fill();
    c.fillStyle = '#cc5d39';
    c.fillRect(549, 75, 12, 46);
    c.fillRect(545, 72, 20, 9);
    c.fillStyle = '#307b7c';
    c.fillRect(515, 109, 92, 38);
    text(c, 'な ぎ う ら', 561, 127, 15, '#fff2cf', 84);
    c.save();
    c.translate(152, 205);
    c.rotate(-0.14);
    text(c, entry.date, 0, -68, 42, '#506366', 186);
    text(c, entry.fish + '　' + entry.size + ' cm', 0, 0, 38, '#506366', 216);
    c.strokeStyle = '#4b7c7b';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(-74, 81);
    c.quadraticCurveTo(-19, 28, 44, 78);
    c.lineTo(74, 54);
    c.lineTo(74, 107);
    c.lineTo(44, 78);
    c.quadraticCurveTo(-19, 123, -74, 81);
    c.stroke();
    c.beginPath();
    c.arc(-43, 77, 3, 0, tau);
    c.stroke();
    c.restore();
    c.save();
    c.translate(488, 103);
    c.rotate(-0.19);
    c.globalAlpha = 0.65;
    c.strokeStyle = '#6f4f42';
    c.lineWidth = 4;
    for (let r of [46, 54]) {
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    text(c, '凪 浦', 0, -17, 23, '#70432b', 65);
    text(c, '7.21', 0, 16, 22, '#70432b', 56);
    c.restore();
  });
}
