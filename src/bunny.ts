// Draw the messenger in local coordinates. Its paw and the loop of the charm
// share an anchor so that the selected charm follows the entire reach.
type Pose = {
  time: number;
  reach: number;
  fly: number;
  wave: number;
  blink: number;
  tilt: number;
  talk: number;
  armX: number;
  armY: number;
};
type Paint = string | CanvasGradient;
const tau = 2 * Math.PI;
const outline = "#bd8b78",
  brown = "#673a30";
const paths = new Map<string, Path2D>();
export function bunny(c: CanvasRenderingContext2D, pose: Pose) {
  const { time, reach, fly, wave, blink, tilt, talk, armX, armY } = pose;
  c.lineCap = "round";
  c.lineJoin = "round";
  function draw(path: Path2D, fill?: Paint, stroke?: Paint, width = 1.6) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(path);
    }
  }
  function art(d: string, fill?: Paint, stroke?: Paint, width = 1.6) {
    let path = paths.get(d);
    if (!path) {
      path = new Path2D(d);
      paths.set(d, path);
    }
    draw(path, fill, stroke, width);
  }
  function ellipse(
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: Paint,
    stroke?: Paint,
    width = 1.5,
    theta = 0,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, theta, 0, tau);
    draw(p, fill, stroke, width);
  }
  function vertical(a: number, b: number, ...stops: string[]) {
    const grad = c.createLinearGradient(0, a, 0, b);
    stops.forEach((v, i) => grad.addColorStop(i / (stops.length - 1), v));
    return grad;
  }
  function glow(x: number, y: number, r: number, color: string) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    return grad;
  }
  function star(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.26);
    const p = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        d = i % 2 ? r * 0.57 : r;
      p.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    p.closePath();
    c.shadowColor = "#ffaf3588";
    c.shadowBlur = 6;
    draw(p, vertical(-r, r, "#fff8af", "#ffda4a", "#f89527"), "#ca7929", 1.3);
    ellipse(-2, -2, 2, 1.1, "#fffeda", undefined, 0, -0.6);
    ellipse(5, -4, 1, 1, "#fffbdc");
    c.restore();
  }
  // The cloud, tail and scarf tail pass behind the torso.
  c.save();
  c.translate(0, 1.5 * Math.sin(4 * time) * fly);
  c.shadowBlur = 12;
  c.shadowColor = "#a5ddff88";
  art(
    "M-60 98C-84 98-88 80-68 76Q-61 64-42 68Q-34 52-17 62Q8 46 26 61Q46 54 55 71Q77 67 80 82Q82 92 66 96Q61 105 42 103Q27 112 9 108Q-9 115-26 108Q-44 111-48 102Q-57 103-60 98Z",
    vertical(65, 111, "#d9eaff", "#fefeff", "#fffdf8", "#bfddff"),
    "#7ca8e0",
    1.75,
  );
  c.shadowBlur = 0;
  art(
    "M-69 90Q-56 94-51 91Q-44 102-26 99Q-6 107 6 102Q27 108 39 98Q61 100 71 90",
    undefined,
    "#d3e6ff",
    2,
  );
  ellipse(0, 83, 51, 7, "#8caee242");
  c.restore();
  ellipse(-41, 61, 15, 13, "#fff9ea", outline);
  c.save();
  c.translate(-27, 38);
  c.rotate(0.11 * Math.sin(6 * time) - 0.09 + fly * 0.68);
  art(
    "M0 -5C-20 7-24 29-49 17L-52 33C-23 47-9 26 10 13Z",
    vertical(-4, 34, "#b21736", "#ff5642", "#ce1835"),
    "#ad3c35",
  );
  art("M-42 20L-45 36M-38 21L-41 37", undefined, "#ffe2a0", 1.45);
  for (let j = 0; j < 5; j++) {
    c.beginPath();
    c.moveTo(-50, 18 + j * 3.65);
    c.lineTo(-57 - j * 0.65, 15 + j * 3.6);
    c.strokeStyle = "#be3542";
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
  const cream = vertical(40, 83, "#fffff7", "#fff6e5", "#efc9b4");
  ellipse(0, 54, 38, 30, cream, outline, 1.8);
  ellipse(0, 64, 21, 14, "#fffaf0");
  // Feet and strawberry-pink paw pads.
  for (const d of [-1, 1]) {
    c.save();
    c.translate(26 * d, 67 + (fly * 3 + wave * 1.5) * Math.sin(5 * time + d * 1.6));
    c.rotate(d * 0.34 + wave * 0.08 * Math.sin(time * 5.3 + d));
    ellipse(0, 0, 16.3, 21.6, vertical(-17, 23, "#fffcf4", "#fff9ee", "#fcdac4"), outline);
    ellipse(0, 5, 8, 7.6, vertical(-3, 12, "#ffcac0", "#ff8e98"));
    ellipse(-2.9, 2, 2.1, 1.2, "#fff5e891", undefined, 0, -0.48);
    for (let i = -1; i <= 1; i++)
      ellipse(i * 6.5, -7 + Math.abs(i) * 2, 2.1, 3, "#ffa8a5", undefined, 0, i * 0.33);
    c.restore();
  }
  const red = vertical(28, 54, "#b22233", "#fa5248", "#c41d36");
  art("M-38 26Q0 32 38 26C47 34 45 49 37 51Q0 59-38 50Q-47 46-38 26Z", red, "#b3493a", 1.55);
  art("M-37 40Q0 49 39 40", undefined, "#ffb080", 1.6);
  art(
    "M-34 31Q-38 42-34 51M-30 32Q-34 42-30 51M29 31Q28 42 31 52M34 31Q33 42 36 51",
    undefined,
    "#ffe4a9",
    1.5,
  );
  ellipse(-20, 50, 2, 2, "#ffbd43");
  ellipse(-6, 50, 1.4, 1.4, "#ffeab3");
  function paw(x: number, y: number, side: number, showPads: number) {
    const dx = x - 29 * side,
      dy = y - 44,
      length = Math.max(6, Math.hypot(dx, dy)),
      angle = Math.atan2(dy, dx);
    c.save();
    c.translate(29 * side, 44);
    c.rotate(angle);
    const limb = new Path2D();
    limb.moveTo(-1, -10);
    limb.bezierCurveTo(length * 0.45, -11, length * 0.65, -14, length, -11);
    limb.bezierCurveTo(length + 15, -9, length + 16, 10, length, 11.3);
    limb.bezierCurveTo(length * 0.62, 13, length * 0.42, 12, -1, 10);
    limb.quadraticCurveTo(-8, 0, -1, -10);
    limb.closePath();
    draw(limb, vertical(-11.5, 13, "#fffdf5", "#fff9eb", "#f8d7c4"), outline, 1.25);
    c.translate(length, 0);
    if (showPads > 0.01) {
      c.save();
      c.scale(showPads, showPads);
      ellipse(-0.9, 0, 4.4, 5.2, "#ffaba7");
      for (let i = -1; i <= 1; i++) ellipse(6 - Math.abs(i), 4.75 * i, 1.76, 1.58, "#fda09b");
      c.restore();
    } else {
      art("M6 7L4 4M9 2L6 1", undefined, "#e9b8a6", 1.3);
    }
    c.restore();
  }
  paw(-31 + 3 * wave, 55 - 3 * wave + Math.sin(time * 5), -1, 0);
  if (wave < 0.12) paw(armX, armY, 1, 0);
  // The head turns separately from the scarf and body.
  c.save();
  c.translate(0, 1.4 * Math.sin(time * 4.2) - 2 * reach);
  c.rotate(tilt);
  c.translate(0, -1.6 + wave * 1.1 * Math.sin(5.1 * time));
  for (const d of [-1, 1]) {
    c.save();
    c.translate(26 * d, -41);
    const twitch =
      wave *
      (0.16 * Math.pow(Math.max(0, Math.sin(time * 3.1 + d)), 10) +
        0.07 * Math.sin(5 * time + 0.7 * d));
    c.rotate(d * (0.27 + 0.05 * Math.sin(4.6 * time + d) + 0.1 * wave + twitch) - 0.23 * fly);
    c.scale(1.03, 0.92 - 0.092 * fly + 0.04 * Math.cos(5 * time + d));
    art(
      "M-18 9C-22 -14-22 -71-3 -73C20 -76 21 -18 17 10Z",
      vertical(-73, 6, "#fffefa", "#fff5e7", "#f5d6bf"),
      outline,
      1.8,
    );
    art(
      "M-11 4C-12 -14-15 -61-2 -62C9 -63 13 -25 10 5Z",
      vertical(-62, -5, "#ee8b8a", "#ffaea8", "#ffdbcc"),
    );
    art("M-13 -47Q-10 -68-4 -68", undefined, "#fff", 1.65);
    c.restore();
  }
  c.scale(1.06, 1.025);
  const face =
    "M-53 -12C-51 -39-32 -55-10 -55Q-18 -64-3 -60Q2 -68 6 -61Q17 -64 11 -55C35 -53 51 -39 54 -12C70 5 55 29 30 33Q0 41-28 33C-57 30-71 6-53 -12Z";
  art(face, vertical(-62, 37, "#fffdf4", "#fff9e9", "#fff9ef", "#ffead6"), outline, 1.8);
  art("M-49 -23Q-43 -42-23 -47", undefined, "#ffffffc9", 2.9);
  ellipse(0, 4, 47, 28, glow(0, 4, 46, "#fffef7ed"));
  ellipse(0, 11, 14, 11, "#fffdf5");
  star(-43, -39, 11.7);
  star(-29, -46, 4.3);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.save();
    c.translate(38, 11);
    c.scale(1, 0.735);
    ellipse(0, 0, 20.5, 20.5, glow(0, 0, 20.5, "#ff7c7af5"));
    ellipse(0, 0.4, 14, 10.7, "#ff9f923d");
    ellipse(7, -5, 1.45, 1.65, "#fff6d8ed");
    art("M-5 2L-2 -3M-1 2L2 -3M3 2L6 -3", undefined, "#fff6e1", 1.05);
    c.restore();
    art("M18 -18Q22 -20.9 26 -19", undefined, "#b07960", 1.35);
    // The greeting alternates between a happy squint, a wink and bright eyes.
    const phase = (time - 4.32 + 9) % 4.8;
    const wink = wave * Math.exp(-Math.pow((phase - 1.95) / 0.2, 4)) * Number(d === 1);
    const smile = wave * Math.exp(-Math.pow((phase - 3.75) / 0.42, 4));
    const open = 1 - Math.max(wink, smile, blink);
    if (open < 0.17) art("M14 -1Q22 -13 30 -1", undefined, brown, 3.4);
    else {
      c.save();
      c.translate(22, -4.4);
      c.scale(1, open);
      ellipse(
        0,
        0,
        9.65,
        11.2,
        vertical(-10, 11, "#352535", "#502e28", "#975537", "#ffaf54"),
        "#6d4033",
        1.05,
      );
      ellipse(0, -1.6, 7.55, 8.8, vertical(-10, 7, "#311c29", "#50292c"));
      art("M-6 6 Q0 12 6 6", undefined, "#ffc676", 1.4);
      ellipse(-3.7 * d, -4.4, 3.7, 3.5, "#fffefc");
      ellipse(2.5 * d, 2, 1.8, 1.85, "#fff9df");
      ellipse(4.6 * d, -5.6, 1.3, 1.3, "#fffced");
      ellipse(-1 * d, 6.85, 0.86, 0.82, "#ffeabc");
      c.restore();
    }
    c.restore();
  }
  c.save();
  c.translate(0, 9.5);
  c.scale(1, 0.54 + talk * 0.43);
  art("M-7 0Q0 4 7 0Q6 13 0 13Q-6 13-7 0Z", "#6f3026", "#71342b", 1);
  art("M-5 9Q0 5 5 9Q0 17-5 9Z", "#ff9992");
  c.restore();
  art("M0 6Q-4 13-9 7M0 6Q4 13 9 7", undefined, brown, 1.65);
  art("M-4 3C-5 0 5 0 4 3Q0 9-4 3Z", "#c97862", brown, 1.1);
  ellipse(-1.2, 2.6, 1.2, 0.7, "#fff4d1");
  c.restore();
  c.save();
  c.translate(7, 3);
  c.scale(0.9, 0.96);
  ellipse(1, 36, 6.9, 6.9, vertical(28, 42, "#fff992", "#ffbb33"), "#e39a21", 1);
  // Small cloud pin on the scarf.
  art(
    "M-16 48C-24 47-23 38-16 38C-15 30-2 29 0 38Q8 36 7 43Q7 48 1 48Z",
    vertical(33, 49, "#fffefc", "#e7faff", "#a6dafa"),
    "#d49328",
    1.55,
  );
  ellipse(-10, 50, 1.55, 2, "#ffd476");

  c.restore();
  if (wave >= 0.12) paw(armX, armY, 1, wave);
}
