// Sand and every object resting on it share this height field. Compress the
// relief near the old anchor and along the polished top of the plinth.
import { mix, smooth, clamp } from './model.js';
export function seabedHeight(x, z) {
  const ripple =
    0.047 * Math.sin(x * 1.42 + z * 0.6) +
    0.026 * Math.sin(z * 2 - x * 0.49) +
    0.013 * Math.sin(x * 2.9 + z * 4.1);
  const bank = smooth(-1.13, -0.04, x) * smooth(4.993, 4.21, x) * smooth(9.23, 9.911, z);
  return mix(-2.443 + ripple, -2.434, bank);
}
export const starBeds = [
  [1.392, 11.384, 1.35],
  [8.872, 7.122, 0.916],
  [4.987, 5.662, 0.761],
  [7.32, 6.019, 0.73],
  [5.152, 6.87, 0.596],
  [0.013, 6.991, 0.809],
  [-1.69, 6.573, 0.725],
  [1.412, 8.014, 0.512],
  [-0.459, 9.54, 0.615],
  [2.335, 5.574, 0.623],
  [10.756, 10.337, 1.012],
];
export const scallops = [
  [1.119, 10.875, 0.866],
  [2.788, 11.705, 0.94],
  [1.933, 10.672, 1.143],
  [1.782, 10.735, 0.484],
  [4.133, 10.764, 0.802],
  [4.277, 10.733, 0.59],
  [-0.149, 11.368, 0.603],
  [-1.962, 10.507, 1.127],
  [0.727, 8.018, 1.094],
  [4.17, 6.435, 0.93],
  [9.512, 6.382, 1.048],
  [10.392, 10.724, 0.889],
  [7.663, 8.867, 1.163],
  [6.472, 10.278, 0.773],
  [-2.343, 5.357, 0.988],
  [-1.238, 6.737, 0.817],
];
export const chainRoute = [
  [-4.966, 7.835],
  [-4.818, 7.853],
  [-4.631, 8.017],
  [-4.467, 8.221],
  [-3.547, 8.917],
  [-2.411, 9.756],
  [-1.241, 10.067],
  [-0.615, 10.203],
  [0.463, 10.203],
  [1.34, 10.203],
  [1.93, 9.991],
  [2.387, 9.971],
  [2.872, 10.361],
];
// Keep larger boulders off the tackle. The little reddish shell sits in the
// open sandy patch between the first chain and the starfish.
export function openSand(x, z) {
  let min = Math.min(
    Math.hypot(x - 0.448, z - 10.563) - 0.595,
    Math.hypot(x - 7.686, z - 7.27) - 0.529,
    Math.hypot(x - 2.27, z - 11.244) - 0.459,
    Math.hypot(x - 3.463, z - 11.032) - 0.653
  );
  if (z > 4.61) {
    for (let [u, v, s] of starBeds) min = Math.min(min, Math.hypot(x - u, z - v) - 0.263 * s);
    for (let [u, v, s] of scallops) min = Math.min(min, Math.hypot(x - u, z - v) - 0.128 * s);
  }
  if (z < 7.35 || x > 4.829) return min;
  for (let i = 1; i < chainRoute.length; i++) {
    const [x0, z0] = chainRoute[i - 1],
      [x1, z1] = chainRoute[i];
    const dx = x1 - x0,
      dz = z1 - z0;
    const u = clamp(((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz));
    min = Math.min(min, Math.hypot(x - x0 - dx * u, z - z0 - dz * u) - 0.136);
  }
  return min;
}
