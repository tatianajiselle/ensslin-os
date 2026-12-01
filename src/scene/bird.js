import { reducedMotion } from "../lib/motion.js";
import { rand } from "../lib/random.js";

const bird = { ready: false };

export function resetBird() {
  bird.ready = false;
}

function treeSpot(world) {
  const T = world.bird.tree;
  return { x: T.x - T.spread * rand(0.35, 1), y: rand(T.top, T.bottom), k: 1, face: 1 };
}

function offscreen(world) {
  const O = world.bird.out;
  return { x: O.x, y: rand(O.top, O.bottom), k: 1.3, face: 1 };
}

function flyTo(t, to, dur, hover) {
  bird.from = { x: bird.x, y: bird.y, k: bird.k };
  bird.to = to;
  bird.start = t;
  bird.dur = dur;
  bird.until = t + dur + hover;
  if (Math.abs(to.x - bird.x) > 2) bird.face = to.x > bird.x ? 1 : -1;
  bird.rest = to.face;
}

function nextMove(world, t) {
  if (bird.mode === "away") {
    Object.assign(bird, offscreen(world), { mode: "arrive", hops: Math.round(rand(3, 4)), visited: false });
    flyTo(t, treeSpot(world), rand(1400, 1800), rand(800, 1500));
  } else if (bird.mode === "window") {
    bird.mode = "tree";
    bird.hops = Math.round(rand(2, 3));
    flyTo(t, treeSpot(world), rand(850, 1100), rand(600, 1500));
  } else if (bird.mode === "leave") {
    bird.mode = "away";
    bird.until = t + rand(45000, 60000);
  } else if (--bird.hops > 0) {
    bird.mode = "tree";
    flyTo(t, treeSpot(world), rand(280, 520), rand(600, 1900));
  } else if (!bird.visited) {
    bird.mode = "window";
    bird.visited = true;
    const Wn = world.bird.window;
    flyTo(t, { x: Wn.x + rand(-12, 12), y: Wn.y + rand(-10, 10), k: 2.4, face: -1 }, rand(900, 1200), rand(3200, 4500));
  } else {
    bird.mode = "leave";
    flyTo(t, offscreen(world), rand(900, 1200), 0);
  }
}

function update(world, t) {
  if (!bird.ready) Object.assign(bird, { ready: true, mode: "away", until: t + 5000 });
  if (t >= bird.until) nextMove(world, t);
  if (bird.mode === "away") return null;
  const e = Math.min(1, (t - bird.start) / bird.dur);
  const ease = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
  const lift = Math.sin(Math.PI * e) * Math.min(30, Math.hypot(bird.to.x - bird.from.x, bird.to.y - bird.from.y) * 0.15);
  bird.x = bird.from.x + (bird.to.x - bird.from.x) * ease;
  bird.y = bird.from.y + (bird.to.y - bird.from.y) * ease - lift;
  bird.k = bird.from.k + (bird.to.k - bird.from.k) * ease;
  if (e >= 1) {
    bird.face = bird.rest;
    bird.x += Math.sin(t / 170) * 1.2 * bird.k;
    bird.y += Math.cos(t / 240) * 0.9 * bird.k;
  }
  return e >= 1;
}

export function drawBird({ ctx, mode, world }, t) {
  if (mode !== "day" || world.narrow || !world.bird) return;
  const hovering = reducedMotion.matches ? true : update(world, t);
  if (hovering === null) return;
  if (reducedMotion.matches && !bird.ready) Object.assign(bird, treeSpot(world), { ready: true });
  const L = world.bird.size * (bird.k || 1);
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.scale(bird.face || 1, 1);
  ctx.rotate(hovering ? -0.45 : -0.15);
  const beat = reducedMotion.matches ? 0.5 : Math.sin(t * 0.11);
  ctx.fillStyle = "rgba(235, 228, 255, 0.32)";
  for (const sweep of [beat, -beat * 0.6]) {
    ctx.save();
    ctx.translate(-L * 0.02, -L * 0.1);
    ctx.rotate(-1.2 + sweep * 0.9);
    ctx.beginPath();
    ctx.ellipse(L * 0.32, 0, L * 0.4, L * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#2f6b4f";
  ctx.beginPath();
  ctx.moveTo(-L * 0.3, -L * 0.02);
  ctx.lineTo(-L * 0.66, L * 0.12);
  ctx.lineTo(-L * 0.58, L * 0.01);
  ctx.lineTo(-L * 0.66, -L * 0.1);
  ctx.closePath();
  ctx.fill();
  const body = ctx.createLinearGradient(0, -L * 0.2, 0, L * 0.2);
  body.addColorStop(0, "#3f9a63");
  body.addColorStop(0.55, "#5fae7a");
  body.addColorStop(1, "#b9c4b8");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, L * 0.01, L * 0.36, L * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(40, 30, 70, 0.35)";
  ctx.lineWidth = 0.8;
  ctx.stroke();
  const shine = 0.55 + 0.45 * Math.sin(t / 700 + bird.x * 0.02);
  const rose = `rgb(${Math.round(150 + 105 * shine)}, ${Math.round(20 + 40 * shine)}, ${Math.round(90 + 60 * shine)})`;
  ctx.fillStyle = rose;
  ctx.beginPath();
  ctx.arc(L * 0.36, -L * 0.08, L * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.22, L * 0.02);
  ctx.quadraticCurveTo(L * 0.36, L * 0.24, L * 0.54, L * 0.04);
  ctx.lineTo(L * 0.48, -L * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c1426";
  ctx.beginPath();
  ctx.arc(L * 0.43, -L * 0.11, Math.max(1, L * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(L * 0.445, -L * 0.135, Math.max(0.7, L * 0.02), Math.max(0.7, L * 0.02));
  ctx.strokeStyle = "#241a30";
  ctx.lineWidth = Math.max(0.9, L * 0.035);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(L * 0.53, -L * 0.07);
  ctx.lineTo(L * 0.95, -L * 0.03);
  ctx.stroke();
  ctx.restore();
}
