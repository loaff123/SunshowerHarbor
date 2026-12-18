// Seen only from near the water, like a pale second plane in a painted backdrop.
// The plinth always reads as a closed object when viewed from above.
import { T, V, pi, tau, group, live, box, rod, cyl, chunk, ring, ball, rng, smooth } from './model.js';
import { U } from './light.js';
import { phase } from './motion.js';
import { dragger, fogColor as haze } from './trawler.js';
U.crossing = { value: new T.Vector4() };
U.horizon = { value: 0 };

export function outerHarbor(root, updates) {
  const distant = live(root);
  distant.userData.distant = true;
  distant.name = 'Outer harbour';
  const r = rng(6386);
  for (const [x, z, angle, count] of [
    [28, -15, 0.264, 12],
    [20.2, 14.659, 1.144, 8],
    [-7.211, 26.81, 1.55, 9],
  ]) {
    let g = group(distant, x, 0, z, angle);
    const len = 2.195 * count;
    box(g, haze(0x789598), 0, 0.201, 0, 1.567, 0.915, len);
    box(g, haze(0x71959a), 0.384, 0.857, 0, 0.446, 0.595, len);
    box(g, haze(0xbdd1c6), 0.38, 1.191, 0, 0.562, 0.077, len);
    for (let j = 0; j < count; j++) {
      const d = (j - (count - 1) * 0.5) * 2.195;
      box(g, haze(r.pick([0x91a6a4, 0x7d9393, 0x87a09d])), -0.747, 0.403, d, 0.183, 0.836, 2.151);
      for (let k = 0; k < 5; k++)
        chunk(g, haze(0x8c9f9f), -1.13, r(0, 0.322), d + r(-0.961, 0.965), 0.581, 0.515, 0.619).rotation.x =
          r(0, 3);
    }
    const end = len * 0.5 - 0.545;
    cyl(g, haze(0xbcd5ce), 0, 1.699, end, 0.357, 2.071, 0.259, 16);
    cyl(g, haze(0xcd573b), 0, 2.421, end, 0.296, 0.591, 0.279, 16);
    cyl(g, haze(0x336575), 0, 2.958, end, 0.272, 0.3, 0.232);
    rod(g, haze(0x607980), [0, 3.09, end], [0, 3.868, end], 0.022);
    cyl(g, haze(0xb04534), 0, 2.757, end, 0.461, 0.084, 0.455, 16);
    cyl(g, haze(0xb74834), 0, 3.168, end, 0.32, 0.171, 0.03, 16);
    box(g, haze(0x284a56), 0, 1.539, end + 0.329, 0.209, 0.637, 0.037);
    for (let j = 0; j < 12; j++) {
      const u = (j * tau) / 12;
      rod(
        g,
        haze(0x934335),
        [0.404 * Math.sin(u), 2.756, end + 0.404 * Math.cos(u)],
        [0.404 * Math.sin(u), 3.015, end + 0.404 * Math.cos(u)],
        0.012
      );
    }
    const paint = haze(0xac422e),
      slate = haze(0x465d67);
    for (let h of [2.893, 3.015]) ring(g, paint, 0, h, end, 0.404, 0.013, pi / 2, 0, 24, 5);
    cyl(g, slate, 0, 2.718, end, 0.417, 0.066, 0.417, 20);
    cyl(g, paint, 0, 2.835, end, 0.293, 0.031, 0.298, 20);
    cyl(g, paint, 0, 3.089, end, 0.293, 0.042, 0.32, 20);
    for (let j = 0; j < 8; j++) {
      const u = (j * tau) / 8;
      rod(
        g,
        paint,
        [0.28 * Math.sin(u), 2.834, end + 0.28 * Math.cos(u)],
        [0.24 * Math.sin(u), 3.086, end + 0.24 * Math.cos(u)],
        0.014
      );
      rod(
        g,
        slate,
        [0.261 * Math.sin(u), 2.547, end + 0.261 * Math.cos(u)],
        [0.408 * Math.sin(u), 2.707, end + 0.408 * Math.cos(u)],
        0.018
      );
    }
    cyl(g, slate, 0, 3.267, end, 0.057, 0.081, 0.048);
    ball(g, haze(0xe1ab59), 0, 3.853, end, 0.038);
    cyl(g, haze(0x7e9a99), 0, 0.892, end, 0.413, 0.133, 0.4, 20);
    cyl(g, haze(0xa5bdb5), 0, 0.991, end, 0.369, 0.061, 0.364, 20);
    for (let s of [-1, 1]) {
      const p = group(g, 0, 0, end, (s * pi) / 2);
      for (let h of [1.568, 2.259]) {
        rod(p, slate, [0, h, 0.27], [0, h, 0.349], 0.081);
        ring(p, haze(0xd2b787), 0, h, 0.352, 0.079, 0.016, 0, 0, 14, 6);
      }
      rod(g, slate, [s * 0.117, 1.2, end - 0.397], [s * 0.117, 2.767, end - 0.39], 0.014);
    }
    for (let j = 0; j < 10; j++)
      rod(g, slate, [-0.12, 1.277 + 0.157 * j, end - 0.388], [0.12, 1.277 + 0.157 * j, end - 0.388], 0.013);
    for (let j = 0; j < 4; j++) {
      const pos = end - 1.146 * j - 1.147;
      rod(g, haze(0x51676b), [-0.471, 0.912, pos], [-0.471, 0.912, pos - 1.146], 0.016);
    }
    for (let s of [-1, 1]) {
      const edge = group(g, 0, 0, s * len * 0.5);
      for (let j = 0; j < 4; j++) {
        const h = 0.131 + 0.154 * j;
        box(edge, haze(j % 2 ? 0x697d79 : 0x627b7b), 0, h, s * 0.018, 1.549, 0.151, 0.031);
      }
      for (let x of [-0.545, 0.545]) {
        cyl(edge, haze(0x46545a), x, 0.738, -0.334 * s, 0.078, 0.161, 0.081, 9);
        cyl(edge, haze(0x32404d), x, 0.815, -0.334 * s, 0.095, 0.031, 0.095, 9);
      }
    }
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5 - count * 0.5) * 2.195;
      box(g, haze(0x52696c), 0.752, 0.388, u, 0.126, 0.551, 0.129);
      box(g, haze(0x8c9e95), 0.765, 0.663, u, 0.151, 0.059, 0.151);
      box(g, haze(0x2d5760), 0.156, 0.898, u - 1.035, 0.018, 0.487, 0.026);
      box(g, haze(0xcce0db), -0.62, 0.67, u, 0.104, 0.043, 2.137);
    }
    for (let i = 1; i <= 5; i++)
      rod(g, haze(0x768586), [-0.471, 0.628, end - i * 1.147], [-0.471, 1.173, end - i * 1.147], 0.022);
    rod(g, haze(0x768586), [-0.471, 1.173, end - 1.147], [-0.471, 1.173, end - 5.735], 0.024);
  }
  // Outbound trawler beyond the mole
  const trawler = live(distant);
  dragger(trawler, updates);
  trawler.name = 'Dragger';
  trawler.rotation.order = 'YXZ';
  const dir = V();
  updates.push((t, camera) => {
    camera.getWorldDirection(dir);
    const elevation = 1 - smooth(0.104, 0.358, Math.abs(dir.y));
    const distance =
      1 - smooth(9.8, 14.8, Math.max(Math.abs(camera.position.x), Math.abs(camera.position.z)));
    const view = smooth(-0.35, 0.56, Math.max(dir.x, dir.z));
    U.horizon.value = elevation * view * distance * smooth(0.126, 1.71, camera.position.y);
    // The rear windows on the hill look back down from the ridge, across
    // the other side of the strait. Keep that view even with a low aim.
    const { x: ex, y: ey, z: ez } = camera.position;
    if (ex < -5.03 && ez < -4.29 && ey > 2.61 && ey < 6.12) {
      const indoor = (x, y, z, a, k) => {
        const u = (ex - x) / k,
          v = (ez - z) / k,
          h = (ey - y) / k;
        const nx = Math.abs(u * Math.cos(a) - v * Math.sin(a)),
          nz = Math.abs(v * Math.cos(a) + u * Math.sin(a));
        const margin = Math.min(1.51 - nx, 1.206 - nz, h - 0.198, 1.972 - h);
        return 0.943 * smooth(-0.13, 0.211, margin);
      };
      U.horizon.value = Math.max(
        U.horizon.value,
        indoor(-9.435, 2.739, -5.815, 0.134, 0.874),
        indoor(-10.141, 4.029, -10.114, -0.049, 0.912),
        indoor(-6.831, 4.029, -10.058, 0.031, 0.914)
      );
    }
    distant.visible = U.horizon.value > 0.095;
    const z = -39 + 1.107 * phase(t),
      x = 35.49 + 0.126 * z;
    const a = -pi / 2 + Math.atan(0.126);
    const fade = smooth(-39, -31, z) * smooth(41, 32, z);
    trawler.position.set(x, 0.041 * Math.sin(t * 1.96), z);
    trawler.rotation.set(0.031 * Math.cos(t * 1.61), a, 0.019 + 0.016 * Math.sin(t * 2.07));
    trawler.visible = fade > 0;
    U.crossing.value.set(x, z, a, fade);
  });
  return distant;
}
