"use client";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { RotateCcw, X } from "lucide-react";
import type { Wish } from "./christmas";
import { drawFlight, hangTime, helloTime, nearTime, readerArt } from "./bunny";
import { useLanguage } from "./i18n";
import { Sparkles } from "./scene";

export type Flight = { item: Wish; preview: boolean; landed: boolean };
type Props = {
  flight: Flight;
  target: RefObject<HTMLButtonElement | null>;
  close: () => void;
  setLanded: (landed: boolean) => void;
};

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
    const { reader, reactions } = readerArt();
    const fallback = new Image();
    fallback.src = "/bunny.webp";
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
    const requested = performance.now();
    let skippedAt: number | undefined;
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
      const ready = reader.complete && reader.naturalWidth > 0;
      if (!finish.current && ms - requested < 2500 &&
          (!icon.complete || !reader.complete || (!ready && !fallback.complete))) return;
      if (start < 0) start = ms;
      const reduced = motion.matches;
      if (finish.current && skippedAt === undefined) skippedAt = ms;
      const time = reduced ? 4.42 : skippedAt !== undefined
        ? 4.76 + (ms - skippedAt) / 1000 : (ms - start) / 1000;
      if (time >= hangTime && !arrived) {
        land.current(true);
        arrived = true;
      }
      if (time >= nearTime && !forward) {
        setNear(true);
        forward = true;
      }
      if (time >= helloTime && !said) {
        greet(true);
        said = true;
      }
      const artwork = ready ? reader : fallback;
      if (reduced) {
        const frameKey = artwork.src + "-" + reactions.naturalWidth;
        if (sheet.dataset.still === frameKey) return;
        if (artwork.complete) sheet.dataset.still = frameKey;
      }
      ctx.clearRect(0, 0, width, height);
      drawFlight(ctx, artwork, reactions, icon, time, { width, height, tx, ty, diameter });
    }
    function refresh() {
      if (said) finish.current = true;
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
