"use client";

import { memo, useEffect, useRef, type RefObject } from "react";
import { type Tree, type Decoration, type Ornament as TreeItem } from "./christmas";
import { onBranch, tiers } from "./branches";
import { useLanguage } from "./i18n";

export function Ornament({ type, className = "" }: { type: Decoration; className?: string }) {
  return (
    <img
      alt=""
      className={"charm " + className}
      draggable="false"
      src={"/" + type + ".webp"}
      width="100"
      height="100"
    />
  );
}

export function Sparkles({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 54" className={"sparkles " + className} fill="currentColor" aria-hidden="true">
      <path d="M27 9C25 24 24 26 13 28C24 30 25 32 27 47C29 32 30 30 41 28C30 26 29 24 27 9Z" />
      <path d="M7 0C6 8 5 9 0 10C5 11 6 12 7 20C8 12 9 11 14 10C9 9 8 8 7 0Z" />
      <path d="M44 36Q43 44 38 45Q43 46 44 54Q45 46 50 45Q45 44 44 36Z" />
      <circle cx="5.5" cy="35" r="1.8" />
      <circle cx="44" cy="13" r="1.5" />
    </svg>
  );
}

export function Envelope() {
  return (
    <svg className="letter-icon" viewBox="0 0 39 32" fill="none" aria-hidden="true">
      <rect
        x="1"
        y="3"
        width="36.5"
        height="26"
        rx="4.5"
        fill="#fff4d8"
        stroke="#f9d986"
        strokeWidth="1.6"
      />
      <path d="M2.5 27L15 16M36 27L23.5 16" stroke="#d09f64" strokeWidth="1.2" />
      <path
        d="M2.3 5.1L16.4 17a4.4 4.4 0 0 0 5.7 0L36.4 5.1"
        stroke="#c08447"
        strokeWidth="1.4"
        fill="#fff9ea"
      />
      <path
        d="M19.4 23C16.5 20.7 12 18 12 14.8C12 10.2 17.1 9.2 19.4 12.6C21.7 9.2 26.9 10.2 26.9 14.8C26.9 18.1 22.5 20.7 19.4 23Z"
        fill="#c52f39"
        stroke="#f2c67b"
        strokeWidth=".8"
      />
      <path
        d="M14.3 14.8C14.4 13.8 15 13.1 16 13.1"
        stroke="#fff6d4"
        strokeLinecap="round"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export const Snow = memo(function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0,
      h = 0,
      frame = 0,
      last = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const flakes = Array.from({ length: 164 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.pow(Math.random(), 2) * 2.1 + 0.56,
      phase: Math.random() * 6.28,
      speed: Math.random() * 12 + 5,
      opacity: 0.32 + Math.random() * 0.55,
    }));
    function paint(t: number) {
      frame = requestAnimationFrame(paint);
      if (t - last < 32 || !ctx) return;
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      const n = Math.min(flakes.length, Math.ceil((w * h) / 8500) + 34);
      for (let i = 0; i < n; i++) {
        const f = flakes[i];
        f.y = (f.y + ((f.speed + f.size * 6) * dt) / h) % 1;
        f.x = (f.x + ((3.3 + Math.sin(t * 0.0008 + f.phase) * 7) * dt) / w + 1) % 1;
        ctx.globalAlpha =
          f.opacity * (0.83 + 0.16 * Math.cos(t * 0.001 + f.phase)) * Math.min(1, (1 - f.y) * 5);
        ctx.beginPath();
        ctx.arc(f.x * w, f.y * h, f.size, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    function size() {
      const res = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * res;
      canvas.height = h * res;
      ctx?.setTransform(res, 0, 0, res, 0, 0);
    }
    function resume() {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduce.matches) frame = requestAnimationFrame(paint);
      else ctx?.clearRect(0, 0, w, h);
    }
    const obs = new ResizeObserver(size);
    obs.observe(canvas);
    size();
    resume();
    document.addEventListener("visibilitychange", resume);
    reduce.addEventListener("change", resume);
    return () => {
      cancelAnimationFrame(frame);
      obs.disconnect();
      document.removeEventListener("visibilitychange", resume);
      reduce.removeEventListener("change", resume);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="snow" />;
});

type SceneProps = {
  tree: Tree;
  flight: { item: TreeItem; landed: boolean } | null;
  target: RefObject<HTMLButtonElement | null>;
  onRead: (index: number) => void;
  open: () => void;
};
export function Scene({ tree, flight, target, onRead, open }: SceneProps) {
  const { t, label } = useLanguage();
  const items: TreeItem[] = flight && flight.item.id === -1 ? [...tree.items, flight.item] : tree.items;
  return (
    <>
      <div className="illustration">
        <picture>
          <source media="(max-aspect-ratio: 7/10)" srcSet="/mint-portrait.webp" />
          <img src="/mint-tree.webp" alt={t("alt")} fetchPriority="high" draggable="false" />
        </picture>
        <div aria-hidden="true" className="lights">
          <i className="sunburst pin" />
        </div>
        <button
          tabIndex={-1}
          className="tree-target"
          aria-label={tree.mine ? t("all") : t("write")}
          onClick={open}
        />
        <div className="ornaments">
          {tiers(items.length).map(({ start, count, style }, row) => (
            <div className="tier" style={style} key={row}>
              {count > 1 && (
                <svg
                  className="thread"
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 0Q50 200 100 0"
                    fill="none"
                    stroke="#ffda80"
                    strokeWidth="1.28"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M0 0Q50 200 100 0"
                    fill="none"
                    stroke="#fff5be"
                    strokeLinecap="round"
                    strokeDasharray="0.5 8"
                    strokeWidth="2.35"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
              {items.slice(start, start + count).map((it, local) => {
                const i = start + local;
                const own = tree.mine === it.id;
                const delivering = flight?.item.id === it.id;
                const type = delivering ? flight.item.ornament : it.ornament;
                const author = tree.mine ? tree.items[i]?.name : "";
                const caption = author
                  ? own
                    ? t("mine")
                    : t("from") + author
                  : label(type) + " · " + t("locked");
                return (
                  <button
                    key={it.id}
                    ref={delivering ? target : undefined}
                    style={onBranch(local, count)}
                    className={
                      "pin hanging" +
                      (own ? " mine" : "") +
                      (delivering ? (flight.landed ? " landed" : " airborne") : "")
                    }
                    aria-label={caption}
                    onClick={() => onRead(i)}
                  >
                    <span className="pendant">
                      <Ornament type={type} />
                    </span>
                    <i className="glint" aria-hidden="true" />
                    {author && <span className="tag">{own ? t("mine") : author}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <Snow />
    </>
  );
}
