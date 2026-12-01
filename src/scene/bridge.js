import { reducedMotion } from "../lib/motion.js";

export function drawBridge({ ctx, P, world }, t) {
  const { deckY, towerH, t1, t2, right, horizon } = world;
  if (right.b - right.a < 60) return;
  const topY = deckY - towerH;
  const x0 = right.a - 60;
  const x3 = right.b + 60;
  const sag = deckY - 3;
  const cy = 2 * sag - topY;
  const sideL = { c: [(x0 + t1) / 2, deckY - towerH * 0.15] };
  const sideR = { c: [(t2 + x3) / 2, deckY - towerH * 0.15] };
  const curves = [
    [[x0, deckY - 2], sideL.c, [t1, topY]],
    [[t1, topY], [(t1 + t2) / 2, cy], [t2, topY]],
    [[t2, topY], sideR.c, [x3, deckY - 2]],
  ];
  const at = (cv, u) => {
    const [[ax, ay], [bx, by], [cx, cyy]] = cv;
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const c = u * u;
    return [a * ax + b * bx + c * cx, a * ay + b * by + c * cyy];
  };

  ctx.lineWidth = 1;
  for (const cv of curves) {
    const steps = Math.max(8, Math.round((cv[2][0] - cv[0][0]) / 5));
    for (let i = 1; i < steps; i++) {
      const [x, y] = at(cv, i / steps);
      const wave = reducedMotion.matches ? 0.5 : Math.pow(0.5 + 0.5 * Math.sin(x * 0.045 - t / 260), 6);
      const [rgb, base, glow] = P.hangers;
      ctx.strokeStyle = `rgba(${rgb}, ${base + glow * wave})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, deckY);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = P.bridge;
  ctx.lineWidth = 1.6;
  for (const cv of curves) {
    ctx.beginPath();
    ctx.moveTo(...cv[0]);
    ctx.quadraticCurveTo(...cv[1], ...cv[2]);
    ctx.stroke();
  }

  for (const tx of [t1, t2]) {
    const leg = Math.max(2, towerH * 0.035);
    const gapW = Math.max(5, towerH * 0.11);
    ctx.fillStyle = P.bridge;
    ctx.fillRect(tx - gapW / 2 - leg, topY, leg, horizon - topY);
    ctx.fillRect(tx + gapW / 2, topY, leg, horizon - topY);
    for (const f of [0.02, 0.3, 0.6]) ctx.fillRect(tx - gapW / 2 - leg, topY + towerH * f, gapW + leg * 2, leg * 0.8);
    ctx.fillStyle = P.rim;
    ctx.fillRect(tx + gapW / 2 + leg - 1, topY, 1, horizon - topY);
    if (Math.sin(t / 600 + tx) > 0) {
      ctx.fillStyle = "#ff3d5a";
      ctx.fillRect(tx - 1.5, topY - 3, 3, 3);
    }
  }

  ctx.fillStyle = P.bridge;
  ctx.fillRect(x0, deckY, x3 - x0, Math.max(3, towerH * 0.05));
  ctx.fillStyle = P.deckLights;
  for (let x = x0; x < x3; x += 7) ctx.fillRect(x, deckY + 1, 1.5, 1.2);
}
