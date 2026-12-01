import { reducedMotion } from "../lib/motion.js";

export function quad(fw, u) {
  const [x0, y0] = fw.p0;
  const [x1, y1] = fw.p1;
  const [x2, y2] = fw.p2;
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return [a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2];
}

export function freewayStructure(g, P, fw, ground) {
  g.fillStyle = P.fw[2];
  for (let u = 0.02; u < 1; u += 0.045) {
    const [x, y] = quad(fw, u);
    g.fillRect(x - 2, y, 4, ground - y);
  }
  g.lineCap = "butt";
  g.strokeStyle = P.fw[0];
  g.lineWidth = fw.lw;
  g.beginPath();
  g.moveTo(...fw.p0);
  g.quadraticCurveTo(...fw.p1, ...fw.p2);
  g.stroke();
  g.strokeStyle = P.fw[1];
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(fw.p0[0], fw.p0[1] - fw.lw / 2);
  g.quadraticCurveTo(fw.p1[0], fw.p1[1] - fw.lw / 2, fw.p2[0], fw.p2[1] - fw.lw / 2);
  g.stroke();
}

export function drawCars({ ctx, world }, t) {
  const fw = world.freeway;
  for (const c of world.cars) {
    const u = reducedMotion.matches ? c.u : (c.u + t * c.v) % 1;
    const [x, y] = quad(fw, c.dir > 0 ? u : 1 - u);
    ctx.fillStyle = c.dir > 0 ? "rgba(255, 250, 230, 0.95)" : "rgba(255, 70, 100, 0.95)";
    ctx.fillRect(x, y + (c.dir > 0 ? -fw.lw * 0.25 : fw.lw * 0.05), 3, 1.6);
  }
}
