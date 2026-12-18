// The reverse of the model. The inlaid brass mark is visible only when
// the viewer turns it over. The slipway, stone cores and sand bed meet here.
import { art, box, cyl, group, pi, ring, sheet, sides, tau, text, metal } from './model.js';

function hallmark() {
  return art('Nagiura • reverse', 1024, 1024, (ctx, w, h) => {
    const midnight = '#234c58',
      brass = '#f0be73',
      cream = '#ffe6ad';
    ctx.translate(w / 2, h / 2);
    function circle(x, y, r, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    }
    function line(coords, width, tint) {
      ctx.beginPath();
      for (const [x, y] of coords) ctx.lineTo(x, y);
      ctx.lineWidth = width;
      ctx.strokeStyle = tint;
      ctx.stroke();
    }
    circle(0, 0, 511, midnight);
    for (const [r, width] of [
      [488, 7],
      [471, 2],
      [439, 2.5],
    ]) {
      ctx.strokeStyle = brass;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.stroke();
    }
    for (let j = 0; j < 120; j++) {
      let d = (j * tau) / 120;
      circle(455 * Math.sin(d), 455 * Math.cos(d), j % 5 ? 1.8 : 6, brass);
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 415, 0, tau);
    ctx.clip();
    circle(-25, -159, 121, '#e48b49');
    ctx.fillStyle = midnight;
    ctx.fillRect(-451, -121, 907, 561);
    // The negative spaces between sunlit ripples form a reflection.
    for (let i = 0; i < 4; i++) {
      const wave = Array.from({ length: 201 }, (_, j) => [
        4 * j - 400,
        -111 + i * 24 + 10 * Math.sin(j * 0.18 + i * 0.74),
      ]);
      line(wave, 9 - i * 0.8, brass);
    }
    const gull = new Path2D('M -106 -37 Q -43 -52 0 -9 Q 47 -48 97 -49 Q 46 -22 0 24 Q -41 -18 -106 -37');
    for (const [x, y, scale] of [
      [108, -276, 0.75],
      [-207, -208, 0.53],
      [232, -191, 0.46],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = cream;
      ctx.fill(gull);
      ctx.restore();
    }
    text(ctx, '凪  浦  港', 0, 85, 151, cream, 618, 600, 'center', '"Yu Mincho","SimSun",serif');
    line(
      [
        [-319, 187],
        [319, 187],
      ],
      3,
      brass
    );
    text(ctx, 'N A G I U R A', 0, 249, 62, brass, 455, 600, 'center', 'Georgia,serif');
    text(ctx, '7.21    /    16:27', 0, 335, 39, cream, 295, 500, 'center', 'Georgia,serif');
    ctx.restore();
  });
}
export function plinth(p) {
  const frame = group(p),
    brass = metal(0xeeb668),
    brassDark = metal(0x926d46);
  box(frame, 0x244958, 0, -2.705, 0, 24, 0.24, 24, 0.055);
  box(frame, 0x4a8183, 0, -2.574, 0, 23.99, 0.068, 23.99, 0.018);
  box(frame, brassDark, 0, -2.829, 0, 23.816, 0.043, 23.816, 0.014);
  box(frame, 0x1a3544, 0, -2.853, 0, 23.739, 0.075, 23.739, 0.032);
  for (let s of sides) {
    box(frame, brassDark, s * 10.86, -2.894, 0, 0.031, 0.013, 21.73);
    box(frame, brassDark, 0, -2.894, s * 10.86, 21.73, 0.013, 0.031);
    for (let j of sides) {
      const foot = group(frame, 10.23 * s, -2.871, 10.23 * j);
      cyl(foot, brassDark, 0, -0.037, 0, 0.615, 0.105, 0.665, 48);
      cyl(foot, brass, 0, -0.086, 0, 0.577, 0.023, 0.604, 48);
      cyl(foot, 0x25303a, 0, -0.151, 0, 0.488, 0.117, 0.552, 48);
      ring(foot, 0x171e29, 0, -0.208, 0, 0.415, 0.009, pi / 2, 0, 48);
      const screw = group(frame, 11.346 * s, -2.899, 11.346 * j, 0.415 * j + s * 0.677);
      cyl(screw, brass, 0, -0.001, 0, 0.112, 0.027, 0.14, 28);
      box(screw, 0x634c32, 0, -0.015, 0, 0.022, 0.007, 0.21);
    }
  }
  cyl(frame, brassDark, 0, -2.914, 0, 3.718, 0.056, 3.769, 120);
  ring(frame, brass, 0, -2.937, 0, 3.647, 0.057, pi / 2, 0, 152);
  sheet(frame, hallmark(), 0, -2.952, 0, 7.317, 7.317, 0, pi / 2);
}
