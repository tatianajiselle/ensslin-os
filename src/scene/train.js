import { reducedMotion } from "../lib/motion.js";
import { quad } from "./freeway.js";

const TIMING = { cycle: 30000, run: 9000, delay: 1500 };
const CARS = 5;

export function buildTrain(fw, horizon, d, monLeft, monRight) {
  const carH = Math.max(7, d * 0.08);
  const drop = d * 0.3;
  const lut = [];
  for (let i = 0; i <= 240; i++) {
    const [x, y] = quad(fw, 1 - (i / 240) * 0.75);
    const prev = lut[i - 1];
    lut.push({ s: prev ? prev.s + Math.hypot(x - prev.x, y + drop - prev.y) : 0, x, y: y + drop });
  }
  const sAtX = (x) => (lut.find((q) => q.x <= x) || lut[lut.length - 1]).s;
  const gap = Math.max(1, carH * 0.05);
  const len = CARS * carH * 3.4 + (CARS - 1) * gap;
  const clipX = (monLeft + monRight) / 2;
  return {
    horizon,
    near: lut[0].y - horizon,
    h: carH,
    w: carH * 3.4,
    cars: CARS,
    gap,
    lut,
    clipX,
    stop: sAtX(monRight - carH * 0.8),
    end: sAtX(clipX) + len * 1.1,
  };
}

function trainFront(tr, t) {
  if (reducedMotion.matches) return tr.stop;
  if (t < TIMING.delay) return null;
  const p = (t - TIMING.delay) % TIMING.cycle;
  return p < TIMING.run ? tr.end * (p / TIMING.run) : null;
}

function along(tr, s) {
  const lut = tr.lut;
  const last = lut[lut.length - 1];
  const span = (i, j, d) => {
    const a = lut[i];
    const b = lut[j];
    const dx = (b.x - a.x) / (b.s - a.s);
    const dy = (b.y - a.y) / (b.s - a.s);
    return { x: a.x + dx * d, y: a.y + dy * d, angle: Math.atan2(-dy, -dx) };
  };
  if (s <= 0) return span(0, 1, s);
  if (s >= last.s) return span(lut.length - 2, lut.length - 1, s - lut[lut.length - 2].s);
  let lo = 0;
  let hi = lut.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (lut[mid].s < s) lo = mid;
    else hi = mid;
  }
  return span(lo, hi, s - lut[lo].s);
}

function drawCar(ctx, C, w, h, nose, tail, link) {
  const top = -h;
  if (!tail) {
    ctx.fillStyle = C.under;
    ctx.fillRect(w - 1, top + h * 0.15, link + 2, h * 0.75);
  }
  ctx.fillStyle = C.roof;
  ctx.beginPath();
  ctx.moveTo(nose ? h * 0.62 : h * 0.06, top);
  ctx.lineTo(nose ? h * 0.78 : h * 0.12, top - h * 0.16);
  ctx.lineTo(w - h * 0.06, top - h * 0.16);
  ctx.lineTo(w - h * 0.02, top);
  ctx.closePath();
  ctx.fill();
  const body = ctx.createLinearGradient(0, top, 0, 0);
  body.addColorStop(0, C.body[0]);
  body.addColorStop(1, C.body[1]);
  ctx.fillStyle = body;
  ctx.beginPath();
  if (nose) {
    ctx.moveTo(h * 0.55, top);
    ctx.lineTo(w - h * 0.12, top);
    ctx.quadraticCurveTo(w, top, w, top + h * 0.12);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, 0);
    ctx.lineTo(0, top + h * 0.6);
    ctx.closePath();
  } else {
    ctx.roundRect(0, top, w, h, [h * 0.12, h * 0.12, 0, 0]);
  }
  ctx.fill();
  ctx.fillStyle = C.stripe;
  ctx.fillRect(nose ? h * 0.05 : 0, -h * 0.3, w - (nose ? h * 0.05 : 0), Math.max(1, h * 0.11));
  ctx.fillStyle = C.under;
  ctx.fillRect(0, -h * 0.1, w, h * 0.1);
  ctx.fillStyle = C.win;
  for (let wx = nose ? h * 0.85 : h * 0.3; wx + h * 0.32 < w - h * 0.2; wx += h * 0.52) {
    ctx.fillRect(wx, top + h * 0.17, h * 0.32, h * 0.2);
    ctx.fillRect(wx, top + h * 0.47, h * 0.32, h * 0.16);
  }
  if (nose) {
    ctx.fillStyle = C.cab;
    ctx.beginPath();
    ctx.moveTo(h * 0.55, top + h * 0.12);
    ctx.lineTo(h * 0.72, top + h * 0.12);
    ctx.lineTo(h * 0.72, top + h * 0.42);
    ctx.lineTo(h * 0.16, top + h * 0.42);
    ctx.closePath();
    ctx.fill();
    const hy = -h * 0.2;
    const glow = ctx.createRadialGradient(h * 0.1, hy, 0, h * 0.1, hy, h * 1.4);
    glow.addColorStop(0, `rgba(255, 250, 225, ${C.glow})`);
    glow.addColorStop(1, "rgba(255, 250, 225, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(h * 0.1, hy, h * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fffbe8";
    ctx.fillRect(h * 0.1 - 1, hy - 1, 2.5, 2);
  }
  if (tail) {
    ctx.fillStyle = "#ff3355";
    ctx.fillRect(w - 2.5, -h * 0.24, 2, 2);
  }
}

export function drawTrain({ ctx, P, W, H, world }, t) {
  const tr = world.train;
  const front = trainFront(tr, t);
  if (front === null) return;
  const size = (s) => Math.max(0.4, (along(tr, s).y - tr.horizon) / tr.near);
  ctx.save();
  ctx.beginPath();
  ctx.rect(tr.clipX, 0, W - tr.clipX, H);
  ctx.clip();
  let s = front;
  for (let i = 0; i < tr.cars; i++) {
    const k = size(s);
    const w = tr.w * k;
    const h = tr.h * k;
    const mid = along(tr, s - w / 2);
    ctx.save();
    ctx.translate(mid.x, mid.y);
    ctx.rotate(mid.angle);
    ctx.translate(-w / 2, 0);
    drawCar(ctx, P.train, w, h, i === 0, i === tr.cars - 1, tr.gap * k);
    ctx.restore();
    s -= w + tr.gap * k;
  }
  ctx.restore();
}
