import { rand } from "../lib/random.js";

export function eucalyptus(g, P, x, base, h, spread) {
  const clusters = Array.from({ length: 7 }, (_, i) => ({
    cx: x + rand(-spread * 0.5, spread * 0.5),
    cy: base - h * (0.35 + (i / 7) * 0.6),
    rx: spread * rand(0.25, 0.45),
    ry: h * rand(0.08, 0.14),
  }));
  const leaves = [];
  for (const c of clusters) {
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      leaves.push([c.cx + Math.cos(a) * c.rx * r, c.cy + Math.sin(a) * c.ry * r, rand(-2, 2), rand(9, 20)]);
    }
  }
  const branches = clusters.map((c) => [c.cx, c.cy]);
  const paint = (color, dx, dy) => {
    g.strokeStyle = color;
    g.lineWidth = Math.max(3, h * 0.016);
    g.beginPath();
    g.moveTo(x + dx, base + dy);
    g.quadraticCurveTo(x + spread * 0.1 + dx, base - h * 0.5 + dy, x - spread * 0.05 + dx, base - h * 0.95 + dy);
    g.stroke();
    g.lineWidth = Math.max(1.2, h * 0.006);
    for (const [bx, by] of branches) {
      g.beginPath();
      g.moveTo(x + spread * 0.04 + dx, by + h * 0.12 + dy);
      g.quadraticCurveTo((x + bx) / 2 + dx, by + dy, bx + dx, by + dy);
      g.stroke();
    }
    g.lineWidth = 1.6;
    g.beginPath();
    for (const [lx, ly, sx, sy] of leaves) {
      g.moveTo(lx + dx, ly + dy);
      g.lineTo(lx + sx + dx, ly + sy + dy);
    }
    g.stroke();
  };
  paint(P.tree[2], 1.2, -0.8);
  paint(P.tree[0], 0, 0);
}
