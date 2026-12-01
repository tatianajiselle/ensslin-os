import { reducedMotion } from "../lib/motion.js";

export function drawSky({ ctx, P, W, world }, t) {
  const { frame, horizon } = world;
  const fill = ctx.createLinearGradient(0, frame.top, 0, horizon);
  for (const [o, c] of P.sky) fill.addColorStop(o, c);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, W, horizon);

  for (const s of world.stars) {
    const a = P.starBase + 0.5 * (0.5 + 0.5 * Math.sin(t / s.s + s.p));
    ctx.fillStyle = `rgba(255, 245, 255, ${a})`;
    ctx.fillRect(s.x, s.y, s.r * 1.5, s.r * 1.5);
  }

  for (const c of world.clouds) {
    const span = W + c.w * 2;
    const x = ((((c.x + (reducedMotion.matches ? 0 : (t / 1000) * c.s)) + c.w) % span) + span) % span - c.w;
    ctx.fillStyle = `rgba(${c.c}, ${c.a})`;
    for (const p of c.puffs) {
      for (const grow of [1.6, 1.25, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + p.dx, c.y + p.dy, p.rx * grow, p.ry * grow, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return fill;
}

export function drawSunOrMoon(view, fill, t) {
  if (view.mode === "night") drawMoon(view, fill, t);
  else drawSun(view, fill);
}

function drawMoon({ ctx, world }, fill, t) {
  const { x, y, r } = world.moon;
  if (r < 5) return;
  const breathe = reducedMotion.matches ? 0.5 : 0.5 + 0.5 * Math.sin(t / 2200);
  const halo = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 5);
  halo.addColorStop(0, `rgba(255, 140, 220, ${0.28 + breathe * 0.12})`);
  halo.addColorStop(0.35, `rgba(185, 120, 255, ${0.1 + breathe * 0.06})`);
  halo.addColorStop(1, "rgba(185, 120, 255, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);

  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(255, 113, 206, ${0.3 + breathe * 0.2})`;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(45, 226, 255, ${0.14 + (1 - breathe) * 0.14})`;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.7, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = "rgba(255, 120, 210, 0.95)";
  ctx.shadowBlur = r * 1.1;
  const body = ctx.createLinearGradient(0, y - r, 0, y + r);
  body.addColorStop(0, "#fff6fc");
  body.addColorStop(0.45, "#ffc9ec");
  body.addColorStop(0.75, "#e2a6f5");
  body.addColorStop(1, "#a993ff");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r + 0.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = fill;
  for (let i = 0; i < 5; i++) {
    const gy = y + r * (0.2 + i * 0.165);
    ctx.fillRect(x - r - 2, gy, r * 2 + 4, 1 + i * r * 0.026);
  }
  ctx.restore();
}

function drawSun({ ctx, world }, fill) {
  const { x, y, r } = world.sun;
  if (r < 8) return;
  ctx.save();
  ctx.shadowColor = "rgba(255, 90, 160, 0.9)";
  ctx.shadowBlur = r * 0.5;
  const g = ctx.createLinearGradient(0, y - r, 0, y);
  g.addColorStop(0, "#fff0a8");
  g.addColorStop(0.55, "#ff9a7a");
  g.addColorStop(1, "#ff5fa2");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = fill;
  for (let i = 0; i < 6; i++) {
    const gy = y - r * 0.55 + i * r * 0.1;
    ctx.fillRect(x - r - 2, gy, r * 2 + 4, 1 + i * r * 0.016);
  }
}

export function drawHills({ ctx, P, world }) {
  const { hills, horizon } = world;
  ctx.fillStyle = P.hills;
  ctx.beginPath();
  ctx.moveTo(hills[0][0], horizon);
  ctx.lineTo(hills[0][0], hills[0][1]);
  for (let i = 1; i < hills.length; i++) {
    const [px, py] = hills[i - 1];
    const [x, y] = hills[i];
    ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  }
  ctx.lineTo(hills[hills.length - 1][0], horizon);
  ctx.closePath();
  ctx.fill();
}
