// A hand-painted glass wind bell. The air pushes the paper tail farther
// than the glass. The tongue and paper share a cord but have separate pivots.
import { art, live, group, skin, ring, cyl, ball, rod, paint, metal, pi, tau, brass } from './model.js';

function fish(c, x, y, k, angle, color) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(k, k);
  function fill(col, commands) {
    c.fillStyle = col;
    c.fill(new Path2D(commands));
  }
  fill(color, 'M -26 0 Q -64 -43 -95 -27 Q -73 -13 -77 -1 Q -74 13 -96 31 Q -61 39 -26 0 Z');
  fill('#fff0c4', 'M-36 1 Q-77 -12 -83 -27 Q-50 -11 -36 1 M -45 5 Q -78 30 -91 26 Q-77 24 -45 5');
  fill(color, 'M-36 0 C-13 -13 -4 -35 25 -27 C55 -18 56 14 27 25 C5 35 -12 14 -36 0');
  fill('#ffdb98', 'M -21 3 C-6 5 -4 19 16 23 C25 26 35 17 37 17 Q8 43 -21 3');
  fill('#fff3cf', 'M25 -19 Q9 -17 -3 -5 Q3 -25 25 -19');
  fill(color, 'M3 -14 Q-16 -37 -27 -38 Q-22 -16 3 -6 M5 12 Q-17 35 -23 32 L-4 4 Z');
  c.fillStyle = '#ffebad';
  c.beginPath();
  c.arc(28, -7, 7, 0, tau);
  c.fill();
  c.fillStyle = '#25354c';
  c.beginPath();
  c.arc(30, -7, 4.2, 0, tau);
  c.fill();
  c.restore();
}
function lanternPaint() {
  return art('goldfish on glass', 1280, 384, (c) => {
    // Repeated around the circumference with the seam at the rear.
    for (let i = 0; i < 3; i++) {
      const x = 192 + i * 429,
        y = 226 + Math.sin(i * 4.005) * 28;
      fish(c, x, y, 1.22, -0.263 + i * 0.187, ['#d64622', '#ec5017', '#284776'][i]);
      for (let j = 0; j < 5; j++) {
        c.lineWidth = j % 2 ? 4 : 6;
        c.strokeStyle = j % 2 ? '#72e3ed' : '#f6ffff';
        c.beginPath();
        c.arc(x + 69 + j * 23, y - 10 - 16 * j + 9 * Math.cos(j * 3.768), j % 2 ? 7 : 13, 0, tau);
        c.stroke();
      }
      c.lineWidth = 6;
      c.strokeStyle = '#67b5cf';
      c.beginPath();
      c.moveTo(x - 151, 321);
      c.bezierCurveTo(x - 31, 275, x + 42, 358, x + 244, 312);
      c.stroke();
    }
  });
}
function poetry(room) {
  return art('summer strip ' + room, 270, 703, (c, w, h) => {
    c.fillStyle = '#fff0cd';
    c.fillRect(0, 0, w, h);
    c.fillStyle = ['#2c6591', '#318581', '#ad4b38'][room];
    c.fillRect(0, h - 154, w, 154);
    c.lineWidth = 4;
    for (let j = 0; j < 5; j++) {
      c.strokeStyle = j % 2 ? '#c3f5ef' : '#fff5ce';
      c.beginPath();
      const y = h - 138 + j * 25;
      c.moveTo(-27, y);
      c.bezierCurveTo(90, y + 78, 183, y - 50, 311, y + 27);
      c.stroke();
    }
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = i % 2 ? '#75abc9' : '#1785a5';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(64 + 53 * Math.sin(1 + i * 4), 90 + 41 * i, 9 + 4 * i, 0, tau);
      c.stroke();
    }
    fish(c, 156, 277, 1.22, -1.934, room === 2 ? '#224663' : '#ec4624');
    fish(c, 72, 408, 0.86, -0.737, room === 2 ? '#e7461a' : '#254470');
    c.fillStyle = '#a4472e';
    c.fillRect(w - 58, 470, 34, 35);
    c.fillStyle = '#ffedce';
    c.font = 'bold 27px "Yu Gothic","Microsoft YaHei",sans-serif';
    c.fillText('凪', w - 55, 497);
  });
}
export function summerBell(a, room, updates, wind, x, z) {
  // The small window awning pitches down from y=1.659 at z=1.3785.
  const hook = group(a, room === 2 ? 0.519 : 0.697, 1.617, 1.479);
  cyl(hook, metal(0x8b6234), 0, 0.002, 0, 0.014, 0.01, 0.014, 16).rotation.x = 0.17;
  ring(hook, brass, 0, -0.009, 0, 0.0084, 0.0027);
  const bell = live(hook, 0, -0.016, 0);
  bell.name = 'Glass wind bell';
  const red = 0xb73119,
    rim = metal(0x90c8ce);
  ring(bell, red, 0, -0.006, 0, 0.0074, 0.0018, 0, pi / 2);
  rod(bell, red, [0, -0.011, 0], [0, -0.072, 0], 0.0018);
  ball(bell, brass, 0, -0.048, 0, 0.008, 0.008, 0.008);
  cyl(bell, metal(0xa25e21), 0, -0.056, 0, 0.012, 0.005, 0.009);
  // An open bell with a rolled edge. Print on the outer skin only.
  const profile = [
    [0.054, -0.151],
    [0.053, -0.145],
    [0.058, -0.134],
    [0.064, -0.12],
    [0.066, -0.101],
    [0.061, -0.087],
    [0.054, -0.076],
    [0.041, -0.066],
    [0.026, -0.061],
    [0.009, -0.058],
    [0.003, -0.058],
  ];
  function dome(layer) {
    return profile.map(([r, h]) =>
      Array.from({ length: 57 }, (_, i) => {
        const t = (i / 56 - 0.5) * tau;
        return [Math.sin(t) * (r + layer), h, Math.cos(t) * (r + layer)];
      })
    );
  }
  skin(bell, paint(0xa0efff, 73, 0.183), dome(0));
  skin(bell, lanternPaint(), dome(0.00058));
  ring(bell, rim, 0, -0.15, 0, 0.054, 0.0028, pi / 2, 0, 38);
  ring(bell, 0x406e8d, 0, -0.142, 0, 0.0546, 0.00136, pi / 2, 0, 38);
  const tongue = live(bell, 0, -0.06, 0);
  rod(tongue, red, [0, 0.002, 0], [0, -0.158, 0], 0.00157);
  cyl(tongue, metal(0xc58c47), 0, -0.092, 0, 0.023, 0.013, 0.021, 29);
  ball(tongue, red, 0, -0.106, 0, 0.006, 0.007, 0.006);
  ring(tongue, brass, 0, -0.159, 0, 0.0067, 0.00149, 0, pi / 2, 17);
  const tail = live(tongue, 0, -0.162, 0);
  const rows = Array.from({ length: 10 }, (_, i) => {
    const u = 1 - i / 9;
    return [-1, 0, 1].map((side) => [
      0.032 * side,
      0.005 - u * 0.166,
      -0.013 * Math.sin(u * 3.738) + 0.007 * u + 0.002 * side * side,
    ]);
  });
  skin(tail, poetry(room), rows);
  ring(tail, brass, 0, -0.001, 0.0004, 0.0037, 0.0014);
  updates.push((t) => {
    const b = wind(x, z, t),
      s = t * 4.913 + x;
    bell.rotation.z = -0.18 * b + (0.038 + 0.109 * b) * Math.cos(s);
    bell.rotation.x = 0.039 * Math.sin(s + 1.574) * b;
    bell.rotation.y = 0.103 * Math.cos(s * 0.587);
    const roll = -0.202 * b + (0.053 + 0.071 * b) * Math.cos(s * 1.619 + z);
    const tilt = 0.049 * Math.cos(s * 1.92);
    const angle = Math.hypot(roll, tilt);
    // The bronze disc glances off the rolled glass rim during a gust.
    const rebound = angle > 0.294 ? (0.294 - (angle - 0.294) * 0.55) / angle : 1;
    tongue.rotation.z = roll * rebound;
    tongue.rotation.x = tilt * rebound;
    tail.rotation.z = -0.4 * b + (0.11 + 0.136 * b) * Math.cos(s * 1.385 + 0.32);
    tail.rotation.x = 0.158 * Math.sin(s * 1.261 + 2.207);
    tail.rotation.y = (0.539 + 0.702 * b) * Math.sin(s * 0.626 + 0.67);
  });
}
