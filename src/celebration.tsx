"use client";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { RotateCcw, X } from "lucide-react";
import type { Wish } from "./christmas";
import { bunny } from "./bunny";
import { useLanguage } from "./i18n";
import { Sparkles } from "./scene";

export type Flight = { item: Wish; preview: boolean; landed: boolean };
type Props = {
  flight: Flight;
  target: RefObject<HTMLButtonElement | null>;
  close: () => void;
  setLanded: (landed: boolean) => void;
};
const clamp = (n: number) => Math.min(1, Math.max(n, 0));
function smooth(n: number) {
  const v = clamp(n);
  return v * v * (3 - 2 * v);
}
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const TAU = 2 * Math.PI;
function glint(c: CanvasRenderingContext2D, x: number, y: number, r: number, opacity: number) {
  if (r <= 0 || opacity <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.globalAlpha = opacity;
  c.fillStyle = "#ffdf75";
  c.shadowBlur = 7;
  c.shadowColor = "#ff9d30";
  c.beginPath();
  c.moveTo(0, -1.3);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0.08, -0.08, 1.3, 0);
    c.rotate(Math.PI * 0.5);
  }
  c.fill();
  c.fillStyle = "#fffeed";
  c.scale(0.62, 0.62);
  c.fill();
  c.restore();
}
function heart(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  angle: number,
  opacity: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s);
  c.globalAlpha = opacity;
  const g = c.createLinearGradient(0, -12, 0, 10);
  g.addColorStop(0, "#ffae9d");
  g.addColorStop(1, "#ef3246");
  c.fillStyle = g;
  c.strokeStyle = "#fff0ca";
  c.lineWidth = 1.1;
  const p = new Path2D("M0 10 C-22 -5 -6 -17 0 -7C6 -17 22 -5 0 10Z");
  c.fill(p);
  c.stroke(p);
  c.fillStyle = "#fff9";
  c.beginPath();
  c.ellipse(-5, -5, 2, 1.3, -0.75, 0, TAU);
  c.fill();
  c.restore();
}
export function Celebration({ flight, target, close, setLanded }: Props) {
  const { t, en } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const finish = useRef(false);
  const [run, restart] = useState(0);
  const [near, setNear] = useState(false);
  const [greeting, greet] = useState(false);
  const land = useRef(setLanded);
  land.current = setLanded;
  const item = flight.item;
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const prev = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      prev?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    const sheet = canvas.current!;
    const ctx = sheet.getContext("2d");
    const icon = new Image();
    icon.src = "/" + item.ornament + ".webp";
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0,
      height = 0,
      tx = 0,
      ty = 0,
      diameter = 0;
    const measure = () => {
      delete sheet.dataset.still;
      const area = sheet.getBoundingClientRect();
      width = area.width;
      height = area.height;
      const ratio = Math.min(2, devicePixelRatio, Math.sqrt(4300000 / Math.max(1, width * height)));
      sheet.width = Math.round(width * ratio);
      sheet.height = Math.round(height * ratio);
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
      const branch = target.current?.getBoundingClientRect();
      tx = branch ? branch.left + branch.width / 2 - area.left : width * 0.5;
      ty = branch ? branch.top + branch.height / 2 - area.top : height * 0.5;
      diameter = branch?.width ?? 0.06 * height;
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(sheet);
    if (target.current) watch.observe(target.current);
    let start = -1,
      frame = 0,
      last = -100,
      arrived = false,
      forward = false,
      said = false,
      cancelled = false;
    function tick(ms: number) {
      if (cancelled || !ctx) return;
      frame = requestAnimationFrame(tick);
      if (ms - last < (said ? 32 : 15)) return;
      last = ms;
      if (start < 0) start = ms;
      const reduced = motion.matches;
      const time = reduced ? 4.89 : finish.current ? 4.05 + (ms - start) / 1000 : (ms - start) / 1000;
      if (time >= 1.94 && !arrived) {
        land.current(true);
        arrived = true;
      }
      if (time >= 2.73 && !forward) {
        setNear(true);
        forward = true;
      }
      if (time >= 3.68 && !said) {
        greet(true);
        said = true;
      }
      if (reduced && sheet.dataset.still === "true") return;
      sheet.dataset.still = String(reduced);
      const c = ctx;
      c.clearRect(0, 0, width, height);
      const sign = tx >= width * 0.5 ? 1 : -1;
      const small = Math.min(height * 0.00098, width * 0.00159, 1.24);
      const large = Math.min(height * 0.00206, width * 0.00385, 2.77);
      const u = smooth(time / 1.58),
        reach = smooth((time - 1.12) / 0.65) * (1 - smooth((time - 2.02) / 0.48));
      const into = smooth((time - 2.39) / 1.39);
      const wave = smooth((time - 3.24) / 0.6);
      const breeze = (1 - u) * 0.82 + into * (1 - into) * 3;
      const finalSize = large * (1 + 0.009 * Math.sin(3.6 * time));
      const scale = 1 / ((1 - into) / small + into / finalSize);
      const takeoffY = height * 0.72;
      const hookSize = mix(Math.max(diameter, small * 62), diameter, reach);
      const landingX = tx - sign * 80 * small,
        landingY = ty - 9 * small - diameter * 0.54;
      const x = mix(
        mix(sign === 1 ? -100 * small : width + 100 * small, landingX, u),
        width * 0.5,
        into,
      );
      const y =
        mix(mix(takeoffY, landingY, u) - height * 0.112 * Math.sin(Math.PI * u), height * 0.553, into) -
        Math.sin(into * Math.PI) * 0.045 * height +
        Math.sin(time * 4.5) * height * 0.005 * (1 - reach);
      const wavePhase = 5.1 * time + Math.sin(3.5 * time) * 0.7;
      const pawAngle = 0.72 + 0.26 * Math.sin(wavePhase * 1.45);
      const ax = mix(mix(53, 72, reach), 29 + 37 * Math.cos(pawAngle), wave);
      const ay = mix(mix(37, 9, reach), 44 - 37 * Math.sin(pawAngle), wave);
      const tilt = -0.095 * breeze + 0.082 * reach + 0.075 * wave * Math.sin(3.2 * time);
      const blink = Math.max(
        ...[0.91, 2.28, 3.56].map((n) => Math.exp(-(((time - n) / 0.07) ** 2))),
        wave * Math.exp(-Math.pow((((time + 0.25) % 4.8) - 0.64) / 0.09, 2)),
      );
      const talk = wave * (0.7 + 0.27 * Math.sin(time * (time < 5.45 ? 15 : 4)));
      if (time < 2.15) {
        for (let i = 0; i < 17; i++) {
          const p = (time * 1.4 + i * 0.618) % 1;
          glint(
            c,
            x - sign * small * (48 + 140 * p),
            y + small * (78 + 32 * p + 14 * Math.sin(7 * i)),
            small * (1 - p) * (3 + (i % 6)),
            0.91 * (1 - p),
          );
        }
      }
      if (time > 1.74 && time < 2.95) {
        const p = clamp((time - 1.74) / 1.21);
        for (let i = 0; i < 17; i++) {
          const a = i * 2.4,
            r = diameter * (0.38 + Math.pow(p, 0.69) * (1.1 + (i % 4) * 0.32));
          glint(
            c,
            tx + r * Math.cos(a),
            ty + r * Math.sin(a) + p * p * 16,
            small * ((i % 4) + 4) * Math.sin(Math.PI * p),
            1 - p * p,
          );
        }
      }
      if (into > 0) {
        c.save();
        c.globalAlpha = 0.28 * into;
        c.translate(x, y + scale * 100);
        c.scale(scale, scale * 0.17);
        const shade = c.createRadialGradient(0, 0, 1, 0, 0, 97);
        shade.addColorStop(0, "#2b437d");
        shade.addColorStop(1, "#25537600");
        c.fillStyle = shade;
        c.fillRect(-96, -96, 192, 192);
        c.restore();
      }
      c.save();
      c.translate(x, y);
      c.scale(sign * scale, scale);
      bunny(c, { time, reach, fly: breeze, wave, blink, tilt, talk, armX: ax, armY: ay });
      c.restore();
      // At release the paw is directly above the ornament's final position.
      if (!arrived && icon.complete && icon.naturalWidth) {
        c.save();
        c.translate(x + sign * (ax + 8) * scale, y + ay * scale);
        c.rotate(Math.sin(time * 7) * 0.24 * (1 - reach));
        c.shadowColor = "#42241455";
        c.shadowBlur = 5;
        c.shadowOffsetY = 3;
        c.drawImage(icon, -hookSize / 2, hookSize * 0.04, hookSize, hookSize);
        c.restore();
      }
      if (wave > 0) {
        for (let i = 0; i < 6; i++) {
          const p = ((time - 3.12) * 0.53 + i * 0.383) % 1;
          const d = i % 2 ? 1 : -1;
          const hx = x + d * scale * (77 + Math.sin(i * 8 + p * 2.2) * 14),
            hy = y + scale * (6 - 91 * p);
          const alpha = wave * Math.sin(Math.PI * p);
          if (i % 3 !== 0) heart(c, hx, hy, scale * (0.56 + (i % 3) * 0.17), d * 0.29, alpha);
          else glint(c, hx, hy, scale * 8, alpha);
        }
      }
    }
    function refresh() {
      if (!motion.matches && said) finish.current = true;
      measure();
    }
    motion.addEventListener("change", refresh);
    if (!ctx) {
      land.current(true);
      setNear(true);
      greet(true);
    } else frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      motion.removeEventListener("change", refresh);
      delete sheet.dataset.still;
    };
  }, [item.ornament, target, run]);
  function playAgain() {
    finish.current = false;
    setNear(false);
    greet(false);
    setLanded(false);
    restart((i) => i + 1);
  }
  return (
    <dialog
      ref={ref}
      className={"flight" + (near ? " closeup" : "") + (greeting ? " wishing" : "")}
      aria-label={t("bringing")}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <button autoFocus className="dismiss" aria-label={t("close")} onClick={close}>
        <X size={22} />
      </button>
      {!greeting && (
        <button
          className="skip"
          onClick={() => {
            finish.current = true;
          }}
        >
          {t("skip")}
        </button>
      )}
      {greeting && (
        <>
          <div className="bubble" role="status">
            <p>
              {en ? (
                <>
                  {t("thank")}
                  {item.name && (
                    <>
                      , <bdi>{item.name}</bdi>
                    </>
                  )}
                  !
                </>
              ) : (
                <>
                  {item.name && (
                    <>
                      <bdi>{item.name}</bdi>，
                    </>
                  )}
                  {t("thank")}！
                </>
              )}
            </p>
            <h2>
              <Sparkles className="left" />
              {t("christmas")}
              <Sparkles />
            </h2>
          </div>
          <div className="after-wish">
            <button className="primary" onClick={close}>
              {flight.preview ? t("back") : t("seeTree")}
            </button>
            <button className="again" onClick={playAgain}>
              <RotateCcw size={16} />
              {t("replay")}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
