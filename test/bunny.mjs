import test from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { drawFlight, hangTime, helloTime } from "../src/bunny.ts";

const reader = { naturalWidth: 1254, complete: true };
const reactions = { ...reader };
const charm = { naturalWidth: 256, complete: true };

function render(time, view, secondary = reactions) {
  const images = [];
  let depth = 0;
  function finite(...args) {
    for (const n of args) if (typeof n === "number") assert(Number.isFinite(n));
  }
  const c = new Proxy({
    save() { depth++; },
    restore() { assert(depth-- > 0); },
    createRadialGradient(...args) { finite(...args); return {addColorStop: finite}; },
    drawImage(image, ...args) {
      finite(...args);
      images.push({image, args});
    },
  }, {get: (ctx, key) => ctx[key] ?? finite});
  drawFlight(c, reader, secondary, charm, time, view);
  assert.equal(depth, 0);
  return images;
}

test("Cloud rabbit artwork and greeting sequence on both sides of the tree", () => {
  for (const name of ["cloud-reader", "cloud-wink"]) {
    const data = readFileSync("public/" + name + ".webp");
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
    if (data.toString("ascii", 12, 16) === "VP8X") {
      assert.equal(1 + data.readUIntLE(24, 3), 1254);
      assert.equal(1 + data.readUIntLE(27, 3), 1254);
    }
  }
  for (const [width, height, tx] of [[390,844,144],[1280,720,740],[320,568,160]]) {
    const view = { width, height, tx, ty: height * 0.56, diameter: 38 };
    for (const [time, source, x, y] of [
      [hangTime - 0.01, reader, 0, 0], [hangTime, reader, 0, 0],
      [2.94, reader, 627, 0], [3.5, reactions, 0, 0],
      [helloTime + 0.2, reactions, 627, 0], [5.1, reactions, 0, 627],
      [5.56, reactions, 627, 627], [5.95, reactions, 0, 627],
      [7.8, reactions, 627, 0],
    ]) {
      const frames = render(time, view);
      assert.equal(frames[0].image, source);
      assert.deepEqual(frames[0].args.slice(0,2), [x,y]);
      assert.equal(frames.some(f => f.image === charm), time < hangTime);
    }
    const delayed = {naturalWidth: 0, complete: false};
    for (const t of [3.5, 4.42, 5.56, 9.0])
      assert.equal(render(t, view, delayed)[0].image, reader);
  }
});
