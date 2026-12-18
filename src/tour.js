// A sixty-second sequence. Positions in the following cuts are continuous in
// world time rather than measured in frames. Track shots stay in a boat's frame.
import { V, pi, mix, smooth, clamp } from './model.js';
import { fleet } from './boats.js';
import { sailing } from './motion.js';

export const duration = 60;
export function overview(aspect) {
  return [
    [19.638, 24.153, 43.567],
    [-1.045, -0.794, 0.642],
    Math.max(26.91, (2 * Math.atan(0.367 / aspect) * 180) / pi),
  ];
}
const interp = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const move = (a, b, t) => [interp(a[0], b[0], t), interp(a[1], b[1], t), mix(a[2], b[2], t)];
function aboard(t, [pos, aim, fov]) {
  const { x, z, angle } = sailing(t),
    c = Math.cos(angle),
    s = Math.sin(angle);
  const scale = fleet[0].scale;
  const world = ([u, v, w]) => [x + scale * (u * c + w * s), v * scale, z + scale * (w * c - u * s)];
  return [world(pos), world(aim), fov];
}
const shots = [
  [0, (u, t, aspect) => move(overview(aspect), [[15.354, 20.412, 31.61], [-0.382, 0.583, 0.643], 28.6], u)],
  [
    5.36,
    [[9.723, 5.168, 13.126], [0.154, 1.034, 1.364], 36.5],
    [[6.275, 4.266, 12.369], [-0.376, 1.209, 0.469], 38],
  ],
  [
    8.77,
    (u, t) => {
      const flight = 0.66 * smooth(9.797, 11.87, t) + 0.34 * smooth(9.44, 12.19, t);
      return [
        [
          -3.317 - 0.276 * u + 1.416 * flight,
          2.728 - 0.272 * u + 0.971 * flight,
          6.286 - 0.229 * u + 1.537 * flight,
        ],
        [-5.486 + 2.025 * flight, 2.105 + 1.227 * flight, 4.153 + 0.997 * flight],
        24.6 + 15.78 * flight,
      ];
    },
  ],
  [
    11.7,
    [[-9.858, 2.691, 3.856], [-6.228, 1.617, 2.171], 44.8],
    [[-9.371, 2.033, 3.095], [-6.277, 1.602, 2.184], 42.4],
  ],
  [
    15.02,
    [[-7.948, 1.066, 14.21], [-8.517, 0.97, 10.812], 23.6],
    [[-8.25, 0.969, 12.945], [-8.485, 1.016, 10.842], 22.6],
  ],
  [
    17.97,
    [[-16.687, 3.381, 4.416], [-9.651, 4.109, 2.004], 52.13],
    [[-14.936, 5.127, 4.054], [-9.969, 4.341, 0.548], 54.73],
  ],
  [
    22,
    [[-4.284, 2.537, 1.297], [6.363, 2.691, 3.93], 43.6],
    [[-3.531, 2.796, 1.979], [7.133, 3.03, 3.578], 44],
  ],
  [
    26.54,
    [[14.014, 6.855, 13.859], [8.117, 3.532, 1.728], 43.16],
    [[9.803, 6.817, 12.836], [7.936, 3.848, 1.628], 42.52],
  ],
  [
    30.33,
    [[-2.304, 2.577, -5.232], [-1.424, 2.538, -9.55], 44.6],
    [[-0.859, 2.496, -7.112], [-1.806, 2.505, -10.267], 56.2],
  ],
  [
    34.7,
    [[4.192, 3.022, -6.852], [4.424, 2.688, -10.678], 44.36],
    [[4.377, 2.934, -7.313], [5.096, 2.671, -10.712], 39.41],
  ],
  [
    38.96,
    [[0.201, 0.814, 16.873], [1.212, -0.605, 10.378], 43.91],
    [[2.325, -0.833, 14.987], [1.672, -1.515, 9.837], 41.62],
  ],
  [
    41.58,
    [[0.471, -1.033, 11.824], [3.432, -1.42, 8.729], 41.3],
    [[0.817, -1.342, 11.436], [3.11, -1.744, 8.961], 46.1],
  ],
  [
    44.37,
    (u, t) =>
      aboard(
        t,
        move(
          [[-0.102, 1.548, -1.853], [0.023, 1.346, 0.357], 38.4],
          [[-0.093, 1.522, -1.3], [0.018, 1.351, 0.366], 44.39],
          u
        )
      ),
  ],
  // One crane move from the green wheelhouse to the entire piece. Sweep
  // round the stem as the mooring falls away, then let the boat run ahead.
  [
    48.12,
    (u, t, aspect) => {
      const { x, z } = sailing(t);
      const turn = 0.843 * smooth(47.61, 55.19, t) + 0.157 * smooth(46.75, 56.62, t);
      const pull = smooth(51.466, 60, t);
      const angle = ((-14.79 + turn * 57.47) * pi) / 180;
      const lift = 1.044 + turn * 5.28;
      const arm = 8.54 + 1.064 * turn;
      const aim = [x + 0.13 - turn * 0.291, 1.674 - 0.387 * turn, z - 0.225 - turn * 0.83];
      const pos = [aim[0] + arm * Math.sin(angle), aim[1] + lift, aim[2] + arm * Math.cos(angle)];
      const [tip, center, angleOfView] = overview(aspect);
      return [
        interp(pos, tip, Math.pow(pull, 1.43)),
        interp(aim, center, pull),
        mix(37.86, angleOfView, pull),
      ];
    },
  ],
];

export function tour(t, aspect) {
  let i = 0;
  while (i < shots.length - 1 && t >= shots[i + 1][0]) i++;
  const [start, from, to] = shots[i],
    end = shots[i + 1]?.[0] ?? duration;
  const f = clamp((t - start) / (end - start)),
    u = mix(f, smooth(0, 1, f), 0.68);
  // Hold horizontal framing on narrow screens, including both ends of
  // the opening/closing moves. Their final FOV must agree with Home.
  const safe = 0.367 / Math.tan((26.91 * pi) / 360);
  const pose = typeof from === 'function' ? from(u, t, Math.max(safe, aspect)) : move(from, to, u);
  if (aspect < safe) pose[2] = (2 * Math.atan((Math.tan((pose[2] * pi) / 360) * safe) / aspect) * 180) / pi;
  return pose;
}

// Optional viewing positions. No objects or text are drawn over the scene.
// The wheelhouse rides with the boat. The cat camera follows along the outside
// of the slipway. A manual orbit can stay aboard. A pan always releases it.
function birdwatch(birds, t) {
  // A second tap may find the bollard empty. Check the roof, gallery
  // and water too. All four resting views are inside the startle radius.
  const i = birds.findIndex((b, k) => b.userData.resting && (k !== 3 || t % 96 < 49 || t % 96 > 68));
  const { x, y, z } = birds[i < 0 ? 4 : i].position;
  switch (i) {
    case 0:
      return [[-3.637, 2.615, 5.426], [-5.565, 2.147, 4.061], 31.4];
    case 1:
      return [[x + 0.711, y + 0.681, z + 1.905], [x, y + 0.281, z + 0.096], 32.1];
    case 2:
      return [[x - 1.55, y + 0.631, z + 1.52], [x - 0.04, y + 0.258, z + 0.085], 30.67];
    case 3:
      return [[x - 0.693, y + 0.932, z + 1.983], [x, y + 0.288, z], 31.2];
    default:
      return [[x + 0.952, y + 1.768, z + 3.676], [x, y + 0.31, z], 37.88];
  }
}
export function album(key, t, aspect, boat, cat, birds) {
  if (key === 0) return overview(aspect);
  let pose;
  switch (key) {
    case 1:
      pose = [[8.458, 5.318, 13.811], [-0.876, 1.218, 1.069], 38.32];
      break;
    case 2:
      pose = birdwatch(birds, t);
      break;
    case 3: {
      const { x, y, z, along, short } = cat(t);
      const h = smooth(0.03, 1.28, along) * smooth(5.713, 3.297, along);
      const lane = smooth(4.05, 7.349, along);
      const corner = smooth(0.994, 4.893, along);
      const end = smooth(5.371, 10.197, along);
      const a = 1.455 * corner + end * (short ? 0.854 : 1.625);
      const dist = 1.966 + 0.237 * lane;
      const pos = [
        x + 0.28 - dist * Math.sin(a),
        y + 0.431 + 0.581 * h + 0.418 * corner * (1 - lane) + 1.051 * lane + 0.592 * end * (1 - end),
        z + dist * Math.cos(a),
      ];
      pose = [
        pos,
        [x, y + 0.243 + 0.079 * h + 0.149 * lane + 0.065 * corner * (1 - lane), z + 0.083 * (1 - lane)],
        24.73 + 8.73 * smooth(0.052, 1.45, along),
      ];
      break;
    }
    case 14:
    case 4: {
      const world = (x, y, z) => boat.localToWorld(V(x, y, z)).toArray();
      pose =
        key === 4
          ? [world(-0.091, 1.543, -1.29), world(0.031, 1.316, 0.374), 47.12]
          : [world(-0.025, 1.406, -0.371), world(-0.029, 1.27, 0.452), 31.49];
      break;
    }
    case 5:
      pose = [[-0.677, 2.565, -6.864], [-1.638, 2.49, -10.312], 53.7];
      break;
    case 6:
      pose = [[4.207, 2.724, -7.834], [4.742, 2.787, -10.564], 49.8];
      break;
    case 7: {
      const x = 2.374 + 1.687 * Math.sin(t * 0.357 + 0.531);
      pose = [[x - 0.975, -1.237, 11.772], [x + 0.069, -1.415, 9.35], 54.8];
      break;
    }
    case 8:
      pose = [[13.624, 6.889, 12.141], [8.72, 3.758, 1.391], 39.84];
      break;
    // Shift + number selects a detail that is harder to reach by orbiting.
    case 10:
      pose = [[2.732, -2.172, 11.968], [2.283, -2.253, 11.287], 42.83];
      break;
    case 11:
      pose = [
        [-6.368580979276059, 5.18064, -9.418515446043681],
        [-6.6993843309446035, 4.9320319999999995, -10.443402603399484],
        53,
      ];
      break;
    case 12:
      pose = [[-9.75035, 5.28938, -9.32876], [-10.18436, 4.83794, -10.58911], 63.2];
      break;
    case 13:
      pose = [[-8.593, 3.873, -4.989], [-9.644, 3.359, -5.985], 59.1];
      break;
    case 15:
      pose = [[0.263, 2.681, -7.806], [0.571, 1.707, -8.952], 38.96];
      break;
    case 16:
      pose = [[3.332, 2.692, -9.316], [3.705, 2.181, -10.523], 43.91];
      break;
    case 17:
      pose = [[4.851, -0.924, 15.641], [2.12, -1.134, 8.461], 35];
      break;
    case 18:
      pose = [[10.996, 7.295, 5.178], [9.217, 6.309, 1.868], 39.416];
      break;
    case 19:
      pose = [[-9.754, 2.087, 3.973], [-6.234, 1.737, 2.088], 44.86];
      break;
    default:
      pose = [[-5.27, 6.657, -3.295], [-8.729, 4.576, -8.685], 44.82];
      break;
  }
  pose[2] = (2 * Math.atan(Math.tan((pose[2] * pi) / 360) * Math.max(1, 1.49 / aspect)) * 180) / pi;
  return pose;
}
