// Re-open the cameras from the photo album, without reading any images.
// For a shot from the film, keep only its 60 Hz frame number so it follows
// the same animated camera curve. The other entries hold eye, target, FOV, time.
import { tour } from './tour.js';
const positions = new Map([
  ['nagiura', 0],
  ['berths', [[7.307, 7.255, 15.15], [-1.25, 1.263, 1.29], 37.9, 6.404]],
  ['bollard', 587],
  ['after-school', 846],
  ['davit', [[-8.356, 4.637, 9.641], [-6.893, 2.809, 6.793], 48.9, 17]],
  ['shelter', 1019],
  ['wind', 1264],
  ['auction', 2035],
  ['ice', [[-1.738, 2.146, -6.517], [-1.694, 1.391, -8.552], 39.81, 33.99]],
  ['ferry', 2202],
  ['radio', [[4.831, 2.786, -9.581], [5.731, 2.552, -10.89], 33.8, 36.45]],
  ['flowers', [[9.018, 2.266, -6.957], [9.743, 1.744, -8.577], 37, 9.22]],
  ['hill', [[-5.827, 6.846, -3.92], [-8.558, 4.771, -9.166], 43.35, 1.9]],
  [
    'chime',
    [
      [-9.140177726740255, 3.99756, -4.393426258937668],
      [-8.657418707235527, 3.9713399999999996, -4.606666151337832],
      42.67,
      19.54,
    ],
  ],
  [
    'kitchen',
    [
      [-9.750352709628293, 5.289384, -9.32875544424094],
      [-10.184356969601957, 4.837944, -10.589109896780666],
      63.2,
      0,
    ],
  ],
  ['summer', [[-8.593, 3.873, -4.989], [-9.644, 3.359, -5.985], 59.1, 1]],
  [
    'rehearsal',
    [
      [-6.368580979276059, 5.18064, -9.418515446043681],
      [-6.6993843309446035, 4.9320319999999995, -10.443402603399484],
      53,
      0,
    ],
  ],
  ['back-lane', [[15.136, 13.441, -32.517], [-0.113, 1.009, -1.171], 40.53, 4.2]],
  ['signal', [[10.761, 7.197, 4.94], [9.292, 6.356, 1.87], 38.44, 29.8]],
  ['prism', 1464],
  ['tide', [[1.12, 5.62, 33.827], [0.04, 0.605, 0.443], 30.587, 9.02]],
  ['anchor', [[1.999, 0.113, 16.245], [1.786, -0.926, 10.192], 42.12, 44.024]],
  ['shoal', 2522],
  ['shell', [[2.566691718030526, -2.084, 11.992170761811815], [2.28, -2.253, 11.349], 43.331, 1.24]],
  ['helm', 2772],
  ['departure', 2981],
  ['wake', 3263],
  ['offshore', [[7.34, 2.47, 10.13], [35.56108668, 1.587, 0.2261800000000005], 14.986, 35.74]],
]);
export function postcard(id, aspect) {
  const stored = positions.get(id);
  if (stored === undefined) return null;
  if (typeof stored === 'number') {
    const time = stored / 60;
    return { pose: tour(time, aspect), time };
  }
  const [eye, aim, fov, time] = stored;
  const width = Math.max(1, 1.52 / aspect);
  return {
    pose: [
      eye,
      aim,
      width === 1 ? fov : (360 / Math.PI) * Math.atan(width * Math.tan((fov * Math.PI) / 360)),
    ],
    time,
  };
}
