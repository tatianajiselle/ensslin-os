import { reducedMotion } from "../lib/motion.js";

export function drawRoom(view, t) {
  const { ctx, P, W, H, world } = view;
  const { frame, deskTop } = world;
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 0, W, frame.top);
  ctx.fillRect(0, 0, frame.left, H);
  ctx.fillRect(frame.right, 0, W - frame.right, H);
  ctx.fillRect(0, frame.bottom, W, H - frame.bottom);
  ctx.fillRect(W / 2 - frame.mullion / 2, frame.top, frame.mullion, frame.bottom - frame.top);

  ctx.fillStyle = P.frameRim;
  ctx.fillRect(frame.left, frame.top, 1.5, frame.bottom - frame.top);
  ctx.fillRect(W / 2 + frame.mullion / 2 - 1.5, frame.top, 1.5, frame.bottom - frame.top);
  ctx.fillRect(frame.left, frame.top, frame.right - frame.left, 1.5);

  const sill = ctx.createLinearGradient(0, frame.bottom, 0, deskTop);
  sill.addColorStop(0, P.sill[0]);
  sill.addColorStop(1, P.sill[1]);
  ctx.fillStyle = sill;
  ctx.fillRect(0, frame.bottom, W, deskTop - frame.bottom);
  ctx.fillStyle = P.sillLine;
  ctx.fillRect(0, frame.bottom, W, 1.5);

  const desk = ctx.createLinearGradient(0, deskTop, 0, H);
  desk.addColorStop(0, P.desk[0]);
  desk.addColorStop(1, P.desk[1]);
  ctx.fillStyle = desk;
  ctx.fillRect(0, deskTop, W, H - deskTop);
  ctx.fillStyle = P.deskEdge;
  ctx.fillRect(0, deskTop, W, 2);

  const curtain = ctx.createLinearGradient(frame.right - W * 0.06, 0, W, 0);
  [0, 0.3, 0.55, 0.75, 1].forEach((o, i) => curtain.addColorStop(o, P.curtain[i]));
  ctx.fillStyle = curtain;
  ctx.fillRect(frame.right - W * 0.06, 0, W * 0.06 + (W - frame.right), frame.bottom);

  const { U, props } = world;
  const cb = props.caseBox;
  const leftGap = cb ? cb.l - frame.left : 0;
  const rightGap = cb ? frame.right - cb.r : 0;
  const pad = 10;

  const bunnyCounter = Math.min(U * 0.11, (leftGap - pad * 2) / 1.2);
  const speakerCounter = Math.min(U * 0.17, (rightGap - pad * 2) / 0.62);

  const front = props.disks ? props.disks.b : deskTop + Math.min(U * 0.11, 90);
  const leftEdge = props.keys ? props.keys.l : props.disks ? props.disks.l : W * 0.35;
  const rightEdge = props.disks ? props.disks.r : W * 0.65;
  const frontLeft = leftEdge - frame.left;
  const frontRight = frame.right - rightEdge;

  const bunnyUp = bunnyCounter >= 40;
  const speakerUp = speakerCounter >= 46;
  const speakerRight = !speakerUp && frontRight > 50;
  const speakerLeft = !speakerUp && !speakerRight;

  if (bunnyUp) {
    const bx = frame.left + pad + bunnyCounter * 0.62;
    bunny(view, bx, deskTop, bunnyCounter, t);
    const mugSize = Math.min(U * 0.05, bunnyCounter * 0.45);
    const mx = cb.l - pad - mugSize * 0.6;
    if (mx - mugSize * 0.5 > bx + bunnyCounter * 0.7) mug(view, mx, deskTop, mugSize, t);
  }

  const leftItems = (bunnyUp ? 0 : 1) + (speakerLeft ? 1 : 0);
  if (leftItems && frontLeft > 44) {
    const slot = (frontLeft - pad) / leftItems;
    let x = frame.left + pad / 2;
    if (!bunnyUp) {
      const s = Math.min(U * 0.08, (slot - pad) / 1.2);
      bunny(view, x + slot / 2, front, s, t);
      x += slot;
    }
    if (speakerLeft && slot > 34) {
      const s = Math.min(U * 0.11, (slot - pad) / 0.62);
      speaker(view, x + slot / 2, front, s);
    }
  }

  if (speakerUp) {
    speaker(view, cb.r + rightGap / 2, deskTop, speakerCounter);
  } else if (speakerRight) {
    const s = Math.min(U * 0.11, (frontRight - pad * 2) / 0.62);
    speaker(view, rightEdge + frontRight / 2, front, s);
  }
}

function silhouette({ ctx, P }, draw, rim) {
  ctx.save();
  ctx.translate(2, -1);
  ctx.fillStyle = rim;
  draw();
  ctx.restore();
  ctx.fillStyle = P.obj;
  draw();
}

function bunny(view, x, base, s, t) {
  const { ctx, P } = view;
  const twitch = reducedMotion.matches ? 0 : Math.max(0, Math.sin(t / 900)) ** 30 * 0.12;
  const shape = () => {
    ctx.beginPath();
    ctx.ellipse(x, base - s * 0.32, s * 0.46, s * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + s * 0.34, base - s * 0.64, s * 0.23, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + s * 0.26, base - s * 1.02, s * 0.075, s * 0.27, -0.25 - twitch, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + s * 0.42, base - s * 1.0, s * 0.075, s * 0.27, 0.2 + twitch, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - s * 0.46, base - s * 0.36, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + s * 0.18, base - s * 0.04, s * 0.2, s * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  silhouette(view, shape, P.objRim);
  ctx.fillStyle = "rgba(45, 226, 255, 0.9)";
  ctx.beginPath();
  ctx.arc(x + s * 0.42, base - s * 0.68, s * 0.025, 0, Math.PI * 2);
  ctx.fill();
}

function mug(view, x, base, s, t) {
  const { ctx, P } = view;
  silhouette(view, () => {
    ctx.fillRect(x - s * 0.35, base - s, s * 0.7, s);
    ctx.beginPath();
    ctx.arc(x + s * 0.38, base - s * 0.55, s * 0.2, -Math.PI / 2, Math.PI / 2);
    ctx.lineWidth = s * 0.1;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.stroke();
  }, P.objRim);
  if (reducedMotion.matches) return;
  ctx.strokeStyle = P.steam;
  ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const p = i / 20;
      const sx = x - s * 0.1 + k * s * 0.2 + Math.sin(p * 5 + t / 500 + k * 2) * s * 0.12;
      const sy = base - s * 1.1 - p * s * 1.4;
      i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy);
    }
    ctx.stroke();
  }
}

function speaker({ ctx, P, player }, x, base, s) {
  const h = s * 0.92;
  const w = h * 0.64;
  const left = x - w / 2;
  const top = base - h;
  const playing = document.body.classList.contains("playing");
  const thump = playing && !reducedMotion.matches ? player.beat() : 0;

  ctx.fillStyle = P.objRim;
  ctx.beginPath();
  ctx.roundRect(left + 1.5, top - 1, w, h, w * 0.08);
  ctx.fill();
  ctx.fillStyle = "#17131d";
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, w * 0.08);
  ctx.fill();
  ctx.fillStyle = "#0e0b13";
  ctx.beginPath();
  ctx.roundRect(left + w * 0.06, top + w * 0.06, w * 0.88, h - w * 0.12, w * 0.05);
  ctx.fill();

  const tx = x;
  const ty = top + h * 0.2;
  const tr = w * 0.15;
  ctx.fillStyle = "#2a2433";
  ctx.beginPath();
  ctx.arc(tx, ty, tr, 0, Math.PI * 2);
  ctx.fill();
  const dome = ctx.createRadialGradient(tx - tr * 0.2, ty - tr * 0.2, 0, tx, ty, tr * 0.6);
  dome.addColorStop(0, "#d8d4e0");
  dome.addColorStop(1, "#4a4456");
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(tx, ty, tr * 0.55, 0, Math.PI * 2);
  ctx.fill();

  const wx = x;
  const wy = top + h * 0.58;
  const wr = w * 0.37;
  ctx.fillStyle = "#2a2433";
  ctx.beginPath();
  ctx.arc(wx, wy, wr, 0, Math.PI * 2);
  ctx.fill();
  const cr = wr * (0.84 + thump * 0.06);
  const cone = ctx.createRadialGradient(wx - cr * 0.25, wy - cr * 0.25, cr * 0.1, wx, wy, cr);
  cone.addColorStop(0, "#ffe45c");
  cone.addColorStop(0.7, "#f5c400");
  cone.addColorStop(1, "#b88a00");
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(wx, wy, cr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c99a00";
  ctx.beginPath();
  ctx.arc(wx, wy, cr * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.beginPath();
  ctx.arc(wx - cr * 0.08, wy - cr * 0.08, cr * 0.12, 0, Math.PI * 2);
  ctx.fill();
  if (thump > 0.05) {
    ctx.strokeStyle = `rgba(255, 228, 92, ${thump * 0.5})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(wx, wy, wr + 3 + (1 - thump) * 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.roundRect(x - w * 0.24, top + h * 0.88, w * 0.48, h * 0.035, h * 0.02);
  ctx.fill();

  ctx.fillStyle = playing ? "#3dffb0" : "#3a3344";
  ctx.beginPath();
  ctx.arc(left + w * 0.82, top + h * 0.06 + w * 0.04, Math.max(1.5, w * 0.025), 0, Math.PI * 2);
  ctx.fill();
}
