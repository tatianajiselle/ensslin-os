import { rand } from "../lib/random.js";
import { resetBird } from "./bird.js";
import { freewayStructure } from "./freeway.js";
import { windowsFor, tower } from "./skyline.js";
import { buildTrain } from "./train.js";
import { eucalyptus } from "./tree.js";

export function layout(view) {
  const { canvas, ctx, stage, P } = view;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  view.ratio = ratio;
  view.W = W;
  view.H = H;
  canvas.width = Math.round(W * ratio);
  canvas.height = Math.round(H * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const layer = () => {
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    const g = c.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { c, g };
  };

  const narrow = W < 700;
  const box = stage.getBoundingClientRect();
  const caseBox = document.querySelector(".case").getBoundingClientRect();
  const monBox = document.querySelector(".monitor").getBoundingClientRect();
  const U = Math.min(H, Math.max(window.innerHeight, 600));
  const deskTop = caseBox.bottom - box.top - 2;
  const frame = {
    top: U * 0.035,
    left: W * 0.025,
    right: W * 0.975,
    bottom: deskTop - U * 0.035,
    mullion: Math.max(10, W * 0.009),
  };
  const horizon = frame.top + (frame.bottom - frame.top) * 0.6;
  const rel = (el) => {
    if (!el || !el.offsetParent) return null;
    const b = el.getBoundingClientRect();
    return { l: b.left - box.left, r: b.right - box.left, t: b.top - box.top, b: b.bottom - box.top };
  };
  const props = {
    caseBox: rel(document.querySelector(".case")),
    keys: rel(document.querySelector(".keyboard")),
    disks: rel(document.querySelector(".disk-box")),
  };
  const monL = narrow ? W * 0.5 : Math.max(frame.left + 140, monBox.left - box.left);
  const monR = narrow ? W * 0.5 : Math.min(frame.right - 140, monBox.right - box.left);
  const sfH = Math.min((horizon - frame.top) * 0.66, U * 0.38);
  const k = sfH / 10;
  const left = { a: frame.left, b: monL + 40 };
  const right = { a: monR - 40, b: frame.right };
  const lw = left.b - left.a;
  const rw = right.b - right.a;
  const d = frame.bottom - horizon;

  const stars = Array.from({ length: P.stars ? Math.round(W / P.stars) : 0 }, () => ({
    x: rand(0, W),
    y: rand(frame.top, frame.top + (horizon - frame.top) * P.starSpread),
    r: rand(0.4, 1.2),
    p: rand(0, Math.PI * 2),
    s: rand(600, 1500),
  }));

  const clouds = Array.from({ length: 22 }, () => {
    const w = rand(0.12, 0.38) * W;
    const puffs = Array.from({ length: 7 }, () => ({ dx: rand(-0.4, 0.4) * w, dy: rand(-4, 4), rx: rand(0.15, 0.35) * w, ry: rand(2, 7) }));
    const [cc, ca] = P.cloud();
    return {
      x: rand(-0.3, 1.1) * W,
      y: frame.top + rand(0.04, 0.82) * (horizon - frame.top),
      w,
      puffs,
      a: ca,
      s: rand(3, 9),
      c: cc,
    };
  });

  const deckY = horizon - sfH * 0.07;
  const towerH = sfH * 0.44;
  const t1 = right.a + rw * 0.32;
  const t2 = right.a + rw * 0.74;
  const sun = { x: (t1 + t2) / 2 + rw * 0.04, y: deckY + sfH * 0.02, r: Math.min(rw * 0.3, sfH * 0.5) };
  const moon = { x: (t1 + t2) / 2 + rw * 0.08, y: deckY - towerH - sfH * 0.42, r: Math.min(rw * 0.12, sfH * 0.17) };

  const hills = [];
  for (let x = right.a - 80; x <= frame.right + 80; x += rw / 7) {
    hills.push([x, horizon - sfH * rand(0.05, 0.15)]);
  }

  const world = { narrow, U, props, frame, horizon, deskTop, stars, clouds, sun, moon, hills, deckY, towerH, t1, t2, right };

  const sky = layer();
  const g = sky.g;
  const haze = g.createLinearGradient(0, horizon - sfH * 0.5, 0, horizon);
  haze.addColorStop(0, P.haze[0]);
  haze.addColorStop(1, P.haze[1]);
  g.fillStyle = haze;
  g.fillRect(0, horizon - sfH * 0.5, W, sfH * 0.5);

  const back = [];
  for (let x = left.a - 20; x < left.b; ) {
    const w = rand(k * 0.9, k * 1.8);
    back.push({ x: x + w / 2, w, h: sfH * rand(0.18, 0.46), top: Math.random() < 0.3 ? "step" : "flat", dark: P.back[0], mid: P.back[1], layer: "back" });
    x += w + rand(0, k * 0.4);
  }
  const landmarks = [
    { x: left.a + lw * 0.12, w: k * 1.6, h: sfH * 0.4, top: "step" },
    { x: left.a + lw * 0.32, w: k * 1.75, h: sfH, top: "dome" },
    { x: left.a + lw * 0.47, w: k * 1.35, h: sfH * 0.72, top: "slant" },
    { x: left.a + lw * 0.58, w: k * 1.5, h: sfH * 0.58, top: "flat", gold: true },
    { x: left.a + lw * 0.68, w: k * 1.4, h: sfH * 0.5, top: "step" },
    { x: left.a + lw * 0.8, w: k * 1.3, h: sfH * 0.42, top: "flat" },
    { x: left.a + lw * 0.9, w: k * 1.15, h: sfH * 0.74, top: "tier" },
  ];
  const front = [];
  for (let x = left.a - 20; x < left.b; ) {
    const w = rand(k * 1.2, k * 2.6);
    front.push({ x: x + w / 2, w, h: sfH * rand(0.08, 0.22), top: "flat", dark: P.front[0], mid: P.front[1] });
    x += w + rand(0, k * 0.3);
  }
  for (let x = right.a - 20; x < right.b + 20; ) {
    const w = rand(k * 1.2, k * 2.8);
    front.push({ x: x + w / 2, w, h: sfH * rand(0.04, 0.12), top: "flat", dark: P.front[0], mid: P.front[1] });
    x += w + rand(0, k * 0.5);
  }
  for (const b of [...back, ...landmarks, ...front]) {
    const skip = b.top === "dome" ? b.w * 0.6 + b.h * 0.1 : b.top === "tier" ? b.h * 0.1 : 0;
    b.win = windowsFor(P, b.x - b.w / 2, horizon - b.h + skip, b.w, b.h - skip, b.layer === "back" ? 0.08 : 0.14);
  }
  world.sf = { ...landmarks[1], base: horizon };
  back.forEach((b) => tower(g, P, b, horizon));
  landmarks.forEach((b) => tower(g, P, b, horizon));
  front.forEach((b) => tower(g, P, b, horizon));
  world.skyline = sky.c;

  const mid = layer();
  const m = mid.g;
  const ground = m.createLinearGradient(0, horizon, 0, frame.bottom);
  ground.addColorStop(0, P.ground[0]);
  ground.addColorStop(1, P.ground[1]);
  m.fillStyle = ground;
  m.fillRect(0, horizon, W, frame.bottom - horizon);

  const fw = {
    p0: [frame.left - 40, horizon + d * 0.36],
    p1: [W * 0.5, horizon + d * 0.12],
    p2: [frame.right + 40, horizon + d * 0.3],
    lw: Math.max(5, d * 0.05),
  };
  world.freeway = fw;

  const monLeft = monBox.left - box.left;
  const monRight = monBox.right - box.left;
  world.train = buildTrain(fw, horizon, d, monLeft, monRight);
  world.cars = Array.from({ length: Math.round(W / 26) }, () => ({ u: Math.random(), v: rand(0.00004, 0.00007), dir: Math.random() < 0.5 ? 1 : -1 }));

  const rows = [0.16, 0.5, 0.86];
  rows.forEach((f, i) => {
    if (i === 2) freewayStructure(m, P, fw, horizon + d * 0.5);
    const base = horizon + d * f;
    const shade = P.rows[i];
    for (let x = frame.left - 30; x < frame.right + 30; ) {
      const w = rand(16, 44) * (1 + i * 0.4);
      const h = d * rand(0.1, 0.22) * (1 + i * 0.35);
      m.fillStyle = shade;
      m.fillRect(x, base - h, w, h);
      if (i === 0) {
        m.fillStyle = P.rowRim;
        m.fillRect(x, base - h, w, 1);
      }
      for (const [wx, wy, c] of windowsFor(P, x, base - h, w, h, 0.1 + i * 0.03)) {
        m.fillStyle = c;
        m.globalAlpha = 0.8;
        m.fillRect(wx, wy, 2, 2.5);
      }
      m.globalAlpha = 1;
      x += w + rand(0, 6);
    }
  });
  world.midground = mid.c;

  const trees = layer();
  const tg = trees.g;
  if (!narrow) {
    eucalyptus(tg, P, right.b - rw * 0.06, frame.bottom + 6, Math.min(d * 1.05 + sfH * 0.2, U * 0.46), rw * 0.22);
  }
  world.trees = trees.c;

  const treeH = Math.min(d * 1.05 + sfH * 0.2, U * 0.46);
  world.bird = {
    tree: { x: right.b - rw * 0.06, spread: rw * 0.22, top: frame.bottom + 6 - treeH * 0.92, bottom: frame.bottom + 6 - treeH * 0.4 },
    window: { x: monRight + (frame.right - monRight) * 0.3, y: frame.top + (horizon - frame.top) * 0.62 },
    size: Math.max(11, U * 0.017),
    out: { x: frame.right + 40, top: frame.top, bottom: frame.top + (horizon - frame.top) * 0.45 },
  };
  view.world = world;
  resetBird();
}
