import type { CSSProperties } from "react";
export type Tier = { start: number; count: number; style: CSSProperties };

// On each canvas the branch tips rise a little towards the sides. Measure all
// positions against the original paintings so resizing can't change their order.
const early = [
  [],
  [1],
  [2],
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 2, 3],
  [1, 2, 4],
  [1, 3, 4],
  [2, 3, 4],
  [1, 2, 3, 4],
];
export function tiers(total: number): Tier[] {
  if (!total) return [];
  const rows = Math.round((Math.sqrt(1 + 8 * total) - 1) / 2);
  const excess = total - (rows * (rows + 1)) / 2;
  const counts =
    early[total] ??
    Array.from(
      { length: rows },
      (_, n) =>
        n + 1 + (excess > 0 && n >= rows - excess ? 1 : excess < 0 && n >= rows + excess ? -1 : 0),
    );
  const m = counts.length;
  const [upper, lower] =
    m === 1
      ? [0.37, 0.37]
      : m === 2
        ? [0.19, 0.655]
        : m === 3
          ? [0.115, 0.815]
          : m === 4
            ? [0.064, 0.893]
            : [0, 1];
  let start = 0;
  const scale =
    total <= 2 ? 1.06 : total <= 6 ? 1.0 : total <= 10 ? 0.94 : Math.min(0.88, 4.05 / Math.sqrt(total));
  return counts.map((count, row) => {
    const k = m === 1 ? upper : upper + ((lower - upper) * row) / (m - 1);
    const span = 68 + 194 * k;
    const pSpan = 68 + 232 * k;
    const sag = count === 1 ? 0 : Math.min(1, 6 / m) * (11 + 25 * k);
    const y = 332 + 341 * k;
    const py = 667 + 436 * k;
    const style = {
      "--y": (y - sag * 0.58) / 9.41 + "%",
      "--py": (py - sag * 0.68) / 17.27 + "%",
      "--w": (2 * span) / 16.72 + "%",
      "--pw": (2 * pSpan) / 9.1 + "%",
      "--h": sag / 9.41 + "%",
      "--ph": (sag * 1.22) / 17.27 + "%",
      "--size": scale,
    } as CSSProperties;
    const out = { start, count, style };
    start += count;
    return out;
  });
}
export function onBranch(index: number, count: number): CSSProperties {
  const end = count === 2 ? 0.7 : count === 3 ? 0.8 : count === 4 ? 0.84 : 0.87;
  const x = count === 1 ? 0 : end * ((2 * index) / (count - 1) - 1);
  return {
    "--bx": (x + 1) * 50 + "%",
    "--by": (1 - x * x) * 100 + "%",
    "--time": -((index * 31 + count * 7) % 19) / 5 + "s",
    "--tilt": -x * 3 + "deg",
  } as CSSProperties;
}
