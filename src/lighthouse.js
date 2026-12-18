import { shell, service, footings, brasswork, dome } from './tower.js';
import {
  pi,
  tau,
  group,
  live,
  box,
  cyl,
  rod,
  ball,
  ring,
  revolve,
  sheet,
  metal,
  cement,
  label,
  art,
  paint,
  iron,
  brass,
  smooth,
} from './model.js';
import './light.js';

export function lighthouse(root, updates) {
  const p = group(root, 9.17, 1.385, 1.7, 0.28);
  p.scale.y = 0.935;
  const red = metal(0xe93923),
    rim = metal(0xb62620),
    rail = metal(0xa33425),
    ivory = cement(0xfffbdf);
  shell(p, red, rim);
  for (let y of [0.17, 0.366, 1.827, 2.98, 4.09]) {
    ring(
      p,
      y < 1 ? rim : y === 4.09 ? ivory : paint(0x9a4b40),
      0,
      y,
      0,
      y < 0.2 ? 1.07 : y === 4.09 ? 0.697 : 1.068 - y * 0.099,
      0.008,
      pi / 2,
      0,
      64,
      6
    );
  }
  const door = group(p, 0, 0.1, 1.075);
  door.rotation.x = -0.099;
  box(door, cement(0xd3d1bf), 0, 0.598, -0.056, 0.718, 1.32, 0.184, 0.022);
  box(door, metal(0x344e55), 0, 0.608, 0.065, 0.605, 1.208, 0.062, 0.018);
  box(door, metal(0x2a7376), 0, 0.607, 0.104, 0.534, 1.14, 0.044, 0.012);
  for (let j = 0; j < 2; j++) {
    box(door, metal(0x245b65), 0, 0.28 + 0.59 * j, 0.129, 0.413, 0.432, 0.012, 0.006);
    box(door, metal(0x316e72), 0, 0.276 + 0.59 * j, 0.137, 0.38, 0.4, 0.009);
    box(door, iron, -0.248, 0.21 + 0.71 * j, 0.136, 0.095, 0.054, 0.024);
  }
  cyl(door, brass, 0.185, 0.576, 0.153, 0.038, 0.053, 0.04, 16).rotation.x = pi / 2;
  ball(door, metal(0xe8b965), 0.185, 0.576, 0.197, 0.055, 0.055, 0.042);
  label(door, '凪 浦 灯 台', '#fff8db', '#234556', 0, 1.308, 0.045, 0.584, 0.147);
  box(door, iron, 0, 1.305, 0.024, 0.61, 0.176, 0.028);
  box(p, cement(0xc0beb6), 0, 0.048, 1.173, 0.814, 0.091, 0.338, 0.019);
  service(p, door);
  footings(root, p);
  cyl(p, rim, 0, 4.289, 0, 1.072, 0.094, 1.105, 64);
  cyl(p, red, 0, 4.396, 0, 1.125, 0.132, 1.125, 64);
  ring(p, rim, 0, 4.441, 0, 1.119, 0.019, pi / 2, 0, 64);
  cyl(p, red, 0, 4.654, 0, 0.65, 0.41, 0.65, 36);
  cyl(p, rim, 0, 4.868, 0, 0.689, 0.079, 0.688, 36);
  for (let j = 0; j < 16; j++) {
    const f = group(p, 0, 0, 0, (tau * j) / 16);
    cyl(f, rail, 0, 4.719, 1.022, 0.022, 0.55, 0.022, 10);
    cyl(f, red, 0, 4.523, 1.022, 0.044, 0.118, 0.042, 10);
    if (j % 2 === 0) rod(f, red, [0, 4.05, 0.65], [0, 4.28, 1.026], 0.044, 0.03);
  }
  for (let h of [4.693, 4.994]) ring(p, rail, 0, h, 0, 1.022, h > 4.9 ? 0.027 : 0.017, pi / 2, 0, 48);
  for (let j = 0; j < 12; j++) {
    const f = group(p, 0, 0, 0, (tau * j) / 12);
    box(f, red, 0, 5.273, 0.57, 0.057, 0.854, 0.067, 0.01);
    const face = group(f, 0, 0, 0, pi / 12);
    sheet(face, paint(0x367891, 21, 0.566), 0, 5.284, 0.554, 0.304, 0.831);
    box(face, rim, 0, 5.348, 0.554, 0.305, 0.023, 0.026);
  }
  // Stepped Fresnel lens and brass drive, visible through the lantern panes.
  cyl(p, iron, 0, 4.954, 0, 0.351, 0.09, 0.349);
  const lens = live(p, 0, 5.267, 0);
  brasswork(p, lens);
  cyl(lens, paint(0xffdf8d, 20), 0, 0, 0, 0.233, 0.522, 0.233, 24);
  for (let j = -4; j <= 4; j++)
    ring(lens, paint(0xc8f1e2, 20), 0, j * 0.058, 0, 0.245 + 0.045 * (1 - Math.abs(j) / 4), 0.024, pi / 2);
  for (let j of [5.599, 4.979]) cyl(p, brass, 0, j, 0, 0.308, 0.061, 0.31);
  cyl(p, rim, 0, 5.702, 0, 0.755, 0.109, 0.755, 48);
  revolve(p, red, 0, 5.74, 0, dome, 48);
  cyl(p, rim, 0, 6.282, 0, 0.068, 0.202, 0.058);
  ball(p, brass, 0, 6.395, 0, 0.082);
  cyl(p, iron, 0, 6.59, 0, 0.011, 0.402, 0.008, 8);
  const halo = live(p, 0, 5.28, 0);
  const light = art(
    'lamp',
    128,
    128,
    (g) => {
      let grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, '#ffffeb');
      grad.addColorStop(0.21, '#fff8bf');
      grad.addColorStop(0.6, '#ffcb66ae');
      grad.addColorStop(1, '#ffbb4500');
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
    },
    true,
    0.61
  );
  for (let j = 0; j < 4; j++) sheet(halo, light, 0, 0, 0, 2.1, 1.48, (pi * j) / 4);
  updates.push((t) => {
    lens.rotation.y = t * 0.64;
    const f = (t + 5) % 96;
    halo.visible = f > 33 && f < 35.5;
    halo.scale.setScalar(0.25 + 0.99 * smooth(33, 33.7, f) * smooth(35.5, 34.85, f));
  });
}
