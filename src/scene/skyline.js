import { pick } from "../lib/random.js";

export function windowsFor(P, L, T, w, h, density) {
  density *= P.win;
  const out = [];
  for (let y = T + 4; y < T + h - 3; y += 5) {
    for (let x = L + 2.5; x < L + w - 3; x += 4) {
      if (Math.random() < density) out.push([x, y, pick(P.winColors)]);
    }
  }
  return out;
}

export function tower(g, P, b, base) {
  const { x, w, h, top } = b;
  const L = x - w / 2;
  const R = x + w / 2;
  const T = base - h;
  g.beginPath();
  if (top === "dome") {
    g.moveTo(L, base);
    g.lineTo(L + w * 0.07, T + w * 0.6);
    g.quadraticCurveTo(x, T - w * 0.3, R - w * 0.07, T + w * 0.6);
    g.lineTo(R, base);
  } else if (top === "slant") {
    g.moveTo(L, base);
    g.lineTo(L, T + h * 0.09);
    g.lineTo(R, T);
    g.lineTo(R, base);
  } else if (top === "tier") {
    g.moveTo(L, base);
    g.lineTo(L, T + h * 0.1);
    g.lineTo(L + w * 0.16, T + h * 0.1);
    g.lineTo(L + w * 0.16, T + h * 0.04);
    g.lineTo(R - w * 0.16, T + h * 0.04);
    g.lineTo(R - w * 0.16, T + h * 0.1);
    g.lineTo(R, T + h * 0.1);
    g.lineTo(R, base);
  } else if (top === "step") {
    g.moveTo(L, base);
    g.lineTo(L, T + h * 0.07);
    g.lineTo(L + w * 0.22, T + h * 0.07);
    g.lineTo(L + w * 0.22, T);
    g.lineTo(R, T);
    g.lineTo(R, base);
  } else {
    g.rect(L, T, w, h);
  }
  g.closePath();
  const face = g.createLinearGradient(L, 0, R, 0);
  face.addColorStop(0, b.dark || P.tower[0]);
  face.addColorStop(0.62, b.mid || P.tower[1]);
  face.addColorStop(1, P.tower[2]);
  g.fillStyle = face;
  g.fill();
  if (b.gold) {
    g.save();
    g.clip();
    const gold = g.createLinearGradient(0, T, 0, base);
    gold.addColorStop(0, "rgba(255, 214, 140, 0.75)");
    gold.addColorStop(0.5, "rgba(255, 160, 120, 0.35)");
    gold.addColorStop(1, "rgba(255, 160, 120, 0)");
    g.fillStyle = gold;
    g.fillRect(L, T, w * 0.62, h);
    g.restore();
  }
  for (const [wx, wy, c] of b.win) {
    g.fillStyle = c;
    g.globalAlpha = P.winAlpha;
    g.fillRect(wx, wy, 1.6, 2.2);
  }
  g.globalAlpha = 1;
  if (top === "dome") {
    g.strokeStyle = P.rim;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(R - w * 0.07 - 0.5, T + w * 0.6);
    g.lineTo(R - 0.5, base);
    g.stroke();
  } else {
    g.fillStyle = P.rim;
    g.fillRect(R - 1, T, 1, h);
  }
  g.strokeStyle = P.tower[1];
  g.lineWidth = 1.2;
  if (top === "slant") {
    g.beginPath();
    g.moveTo(R - w * 0.18, T + h * 0.015);
    g.lineTo(R - w * 0.18, T - h * 0.13);
    g.stroke();
  }
  if (top === "tier") {
    g.beginPath();
    g.moveTo(x, T + h * 0.04);
    g.lineTo(x, T - h * 0.06);
    g.stroke();
  }
  if (top === "dome") {
    g.fillStyle = "rgba(255, 220, 245, 0.18)";
    for (let i = 1; i < 4; i++) g.fillRect(L + (w * i) / 4, T + w * 0.7, 0.8, h - w * 0.7);
  }
}
