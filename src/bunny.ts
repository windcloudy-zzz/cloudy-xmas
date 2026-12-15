// The original courier and the new expression cels use the same cloud baseline.
// Load both when the card opens. Slow networks can play the original sequence.
const sheets: Record<string, HTMLImageElement> = {};
function sheet(src: string) {
  const old = sheets[src];
  if (old && (!old.complete || old.naturalWidth)) return old;
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  sheets[src] = image;
  return image;
}

export function readerArt() {
  return { reader: sheet("/cloud-reader.webp"), reactions: sheet("/cloud-wink.webp") };
}

const paw = { x: (552 - 313.5) / 627, y: (239 - 313.5) / 627 };
const cells = {
  deliver: [0, 0, 0, 0],
  read: [627, 0, -1, 1],
  look: [0, 627, -3, -3],
  wave: [627, 627, 1, -1],
  peek: [0, 0, 1, 0],
  laugh: [627, 0, 0, 1],
  hello: [0, 627, 2, 0],
  wink: [627, 627, 2, 0],
} as const;
type Pose = keyof typeof cells;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => {
  const v = clamp(value);
  return v * v * (3 - 2 * v);
};
const mix = (x: number, y: number, f: number) => x + (y - x) * f;
const turn = Math.PI * 2;
type Brush = CanvasRenderingContext2D;
export const hangTime = 1.94;
export const nearTime = 2.67;
export const helloTime = 3.9;

function glint(c: Brush, x: number, y: number, r: number, alpha: number) {
  if (alpha < 0.01 || r <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.globalAlpha = clamp(alpha);
  c.beginPath();
  c.moveTo(0, -1.3);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0.1, -0.1, 1, 0);
    c.rotate(turn / 4);
  }
  c.fillStyle = "#ffda7d";
  c.fill();
  c.scale(0.67, 0.67);
  c.fillStyle = "#fffef0";
  c.fill();
  c.restore();
}

function light(c: Brush, x: number, y: number, r: number, color: string, alpha: number) {
  if (alpha < 0.01 || r <= 0) return;
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color + "00");
  c.save();
  c.fillStyle = gradient;
  c.globalAlpha = clamp(alpha);
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}

// Keep the hanging, reading and greeting beats distinct. The two wave cels
// line up at the wrist, so closing an eye never interrupts the hand motion.
const waveStart = 4.65;
const period = 9.4;
function performanceAt(time: number, expressive: boolean) {
  const beat = time < waveStart ? time : waveStart + (time - waveStart) % period;
  const hand = (beat - waveStart) / 2.4;
  let pose: Pose;
  if (time < 2.53) pose = "deliver";
  else if (time < 3.28) pose = "read";
  else if (hand >= 0 && hand < 1)
    pose = !expressive ? "wave" : hand > 0.28 && hand < 0.455 ? "wink" : "hello";
  else if (time < 3.9 || (beat > 12.8 && beat < 13.38)) pose = expressive ? "peek" : "read";
  else pose = expressive ? "laugh" : "look";
  // Short ballistic lift when the rabbit peers over the pages, then a softer hop.
  const hop = (t: number) => t > 0 && t < 1 ? 4 * t * (1 - t) : 0;
  const jump = hop((beat - 3.90) / 0.43) + 0.59 * hop((beat - 4.71) / 0.38)
    + 0.35 * hop((beat - 13.38) / 0.48);
  return { pose, hand, jump };
}

function paintCel(c: Brush, art: HTMLImageElement, pose: Pose, size: number, hand: number) {
  const [sx, sy, ox, oy] = cells[pose];
  c.save();
  c.scale(size / 627, size / 627);
  c.translate(ox - 313.5, oy - 313.5);
  if (pose === "wave" || pose === "hello" || pose === "wink") {
    const old = pose === "wave";
    const [x, y, w, h, px, py] = old
      ? [408, 190, 100, 97, 428, 289]
      : [398, 177, 106, 94, 425, 273];
    const angle = (old ? 0.28 : 0.245) * Math.sin(Math.PI * hand) * Math.sin(3.2 * turn * hand);
    c.save();
    c.beginPath();
    c.rect(0, 0, 627, 620);
    c.rect(x, y, w, h);
    c.clip("evenodd");
    c.drawImage(art, sx, sy, 627, 620, 0, 0, 627, 620);
    c.restore();
    c.translate(px, py);
    c.rotate(angle);
    c.drawImage(art, sx + x, sy + y, w, h + 8, x - px, y - py, w, h + 8);
  } else {
    c.drawImage(art, sx, sy, 627, 620, 0, 0, 627, 620);
  }
  c.restore();
}

type View = {
  width: number;
  height: number;
  tx: number;
  ty: number;
  diameter: number;
};

export function drawFlight(
  c: Brush,
  art: HTMLImageElement,
  reactions: HTMLImageElement,
  icon: HTMLImageElement,
  time: number,
  { width, height, tx, ty, diameter }: View,
) {
  if (!width || !height) return;
  const expressive = reactions.complete && reactions.naturalWidth === 1254;
  const {pose, hand, jump} = performanceAt(time, expressive);
  const direction = tx >= width / 2 - 1 ? 1 : -1;
  const small = Math.min(height * 0.282, width * 0.458, 370);
  const tall = width <= height * 0.7;
  const large = Math.min(height * (tall ? 0.431 : 0.455), width * 0.985, 680);
  const approach = ease(time / 1.69);
  const reach = ease((time - 1.11) / 0.63);
  const released = ease((time - hangTime) / 0.66);
  const forward = ease((time - 2.32) / 1.52);
  const depth = 1 / ((1 - forward) / small + forward / large);
  const d = depth * (1 + 0.018 * Math.sin(Math.PI * forward));
  const drift = (1 - reach) + released;
  const dx = direction * paw.x * small;
  const endX = tx - dx - direction * released * small * 0.104;
  const endY = ty - diameter * 0.56 - paw.y * small + released * small * 0.07;
  const cx = mix(
    mix(direction === 1 ? -small / 2 : width + small / 2, endX, approach),
    width * 0.5,
    forward,
  ) + d * 0.009 * Math.sin(1.63 * time) * drift;
  const cy = mix(
    mix(height * 0.733, endY, approach) - height * 0.098 * Math.sin(Math.PI * approach),
    height * (tall ? 0.553 : 0.555), forward,
  ) - height * 0.035 * Math.sin(Math.PI * forward)
    + d * 0.01 * Math.sin(2.58 * time) * drift - d * 0.033 * jump;
  const pitch = (1 - reach) * 0.055 * Math.sin(3.4 * time)
    + forward * 0.015 * Math.sin(1.81 * time) + 0.032 * jump;

  // The wake narrows as the cloud slows down at the branch.
  for (let i = 0; i < 17 && time < 2; i++) {
    const p = (time * 1.14 + i * 0.618) % 1;
    glint(c,
      cx - direction * small * (0.25 + 0.74 * p),
      cy + small * (0.28 + 0.15 * p + 0.089 * Math.sin(i * 7)),
      small * (1 - p) * (0.008 + (i % 6) * 0.005),
      (1 - p) * (1 - reach),
    );
  }
  // Radiance behind the silhouette and flecks in the surrounding air.
  light(c, cx, cy + d * 0.07, d * 0.62, "#fff0bf", 0.12 + 0.23 * forward);
  for (let i = 0; i < 19 && forward > 0; i++) {
    const p = (time * (0.13 + (i % 4) * 0.014) + i * 0.618) % 1;
    const strength = forward * Math.sin(Math.PI * p);
    const x = cx + d * (i % 2 ? 1 : -1) * (0.37 + 0.16 * Math.sin(3.8 * p + 3.7 * i));
    const y = cy + d * (0.38 - 0.91 * p);
    if (i % 3) light(c, x, y, d * (0.006 + 0.003 * (i % 5)), "#ffecad", strength * 0.96);
    else glint(c, x, y, d * (0.012 + 0.015 * strength), strength);
  }
  c.save();
  c.translate(cx, cy);
  if (pose === "deliver") c.scale(direction, 1);
  c.rotate(pitch);
  const sprite = pose === "peek" || pose === "laugh" || pose === "hello" || pose === "wink"
    ? reactions : art;
  if (sprite.complete && sprite.naturalWidth === 1254) paintCel(c, sprite, pose, d, hand);
  else if (sprite.complete && sprite.naturalWidth)
    c.drawImage(sprite, -d * 0.37, -d * 0.37, d * 0.74, d * 0.74);

  if (pose === "read" || pose === "look" || pose === "peek" || pose === "laugh") {
    const open = pose === "read" || pose === "peek";
    const shine = open ? 0.38 : 0.12;
    const line = pose === "peek" ? -0.016 : 0.086;
    light(c, d * 0.035, d * line, d * 0.17, "#ffdb85", shine * (0.85 + 0.15 * Math.sin(5 * time)));
    for (let i = 0; i < 5; i++) {
      const p = (0.58 * time + 0.32 * i) % 1;
      glint(c, d * (0.03 + 0.13 * Math.sin(i * 2.1 + p)), d * (line - 0.09 * p),
        d * (0.004 + 0.007 * Math.sin(p * Math.PI)), (open ? 0.9 : 0.38) * Math.sin(p * Math.PI));
    }
  }
  if (pose !== "deliver") {
    const [x, y] = pose === "hello" || pose === "wink" ? [-0.119, -0.277]
      : pose === "peek" ? [-0.09, -0.254] : pose === "wave" ? [-0.1, -0.264]
      : pose === "read" ? [-0.069, -0.254] : [-0.108, -0.274];
    glint(c, x * d, y * d, 0.027 * d, Math.pow(Math.max(0, Math.cos(3.1 * time)), 10));
  }
  // A small gold sparkle follows the wink away from the glasses.
  if (expressive && hand > 0.28 && hand < 0.60) {
    const p = (hand - 0.28) / 0.32;
    const glow = Math.sin(p * Math.PI);
    glint(c, -d * (0.163 + 0.137 * p), -d * (0.168 + 0.082 * p), 0.041 * d * glow, glow);
    glint(c, -d * (0.184 + 0.144 * p), -d * (0.14 + 0.037 * p), 0.018 * d * glow, glow);
  }

  // Rotate the ornament around its loop. Its center ends exactly at the real DOM hook.
  if (time < hangTime && icon.complete && icon.naturalWidth) {
    c.translate(d * paw.x, d * paw.y);
    c.rotate((0.2 * Math.sin(7.2 * time) - 0.14) * (1 - reach));
    const size = mix(Math.max(diameter, d * 0.272), diameter, reach);
    c.strokeStyle = "#fff0a5";
    c.lineWidth = Math.max(1, size * 0.028);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, size * 0.12);
    c.stroke();
    c.shadowColor = "#54331966";
    c.shadowBlur = size * 0.07;
    c.drawImage(icon, -size / 2, size * 0.06, size, size);
  }
  c.restore();
  if (time > 1.76 && time < 2.94) {
    const p = clamp((time - 1.76) / 1.18);
    const intensity = Math.sin(Math.PI * Math.sqrt(p));
    light(c, tx, ty, diameter * 1.28, "#ffe78f", intensity * 0.55);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4;
      const r = diameter * (0.26 + Math.pow(p, 0.62) * (1.22 + (i % 4) * 0.26));
      glint(c, tx + r * Math.cos(a), ty + r * Math.sin(a) + p * p * 16,
        small * (0.015 + (i % 4) * 0.007), intensity);
    }
  }
}
