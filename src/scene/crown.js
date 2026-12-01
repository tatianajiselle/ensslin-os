const COLS = 24;
const ROWS = 13;
const led = document.createElement("canvas");
led.width = COLS;
led.height = ROWS;
const lg = led.getContext("2d");
const pixels = lg.createImageData(COLS, ROWS);

function seg(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * u, py - ay - dy * u);
}

function walkers(c, r, t) {
  let v = 0;
  const px = c + 0.5;
  const py = r + 0.5;
  for (const [speed, offset, scale] of [[0.0016, 0, 1], [0.0011, 11, 0.8]]) {
    const span = COLS + 10;
    const x = ((t * speed + offset) % span) - 5;
    const step = Math.sin(t * speed * 7 + offset) * 2.2 * scale;
    const top = ROWS - 10.5 * scale;
    const s = scale;
    const d = Math.min(
      Math.hypot(px - x, py - (top + 1.4 * s)) - 1.25 * s,
      seg(px, py, x, top + 3 * s, x, top + 6.3 * s) - 0.9 * s,
      seg(px, py, x, top + 6.3 * s, x + step, top + 10.5 * s) - 0.55 * s,
      seg(px, py, x, top + 6.3 * s, x - step, top + 10.5 * s) - 0.55 * s,
      seg(px, py, x, top + 3.4 * s, x - step * 0.7, top + 6.4 * s) - 0.45 * s,
      seg(px, py, x, top + 3.4 * s, x + step * 0.7, top + 6.4 * s) - 0.45 * s
    );
    v = Math.max(v, Math.max(0, Math.min(1, 1 - d / 0.7)));
  }
  const bg = [90, 70, 150, 0.45 + 0.2 * Math.sin(c * 0.4 + t / 2000)];
  return v > 0.02 ? [255, 244, 228, Math.max(bg[3], v)] : bg;
}

function waves(c, r, t) {
  const v = 0.5 + 0.5 * Math.sin(c * 0.7 + t / 420 + Math.sin(r * 0.55 + t / 900) * 1.6);
  const crest = Math.pow(v, 3);
  return [120 + 135 * crest, 200 + 55 * crest, 255, 0.25 + 0.75 * v];
}

function clouds(c, r, t) {
  const v = 0.5 + 0.25 * Math.sin(c * 0.45 + t / 1300) + 0.25 * Math.sin(r * 0.7 - c * 0.2 + t / 1700);
  const puff = Math.max(0, v - 0.35) / 0.65;
  return [150 + 105 * puff, 140 + 115 * puff, 230 + 25 * puff, 0.35 + 0.65 * puff];
}

const scenes = [walkers, waves, walkers, clouds];
const PERIOD = 9000;

export function drawCrown({ ctx, P, world }, t) {
  const sf = world.sf;
  if (!sf || sf.w < 14) return;
  const idx = Math.floor(t / PERIOD) % scenes.length;
  const next = (idx + 1) % scenes.length;
  const phase = (t % PERIOD) / PERIOD;
  const mix = phase > 0.85 ? (phase - 0.85) / 0.15 : 0;
  const base = P.crownBase;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const a = scenes[idx](c, r, t);
      const b = scenes[next](c, r, t);
      const i = (r * COLS + c) * 4;
      for (let k = 0; k < 3; k++) {
        const ca = base[k] + (a[k] - base[k]) * a[3];
        const cb = base[k] + (b[k] - base[k]) * b[3];
        pixels.data[i + k] = ca + (cb - ca) * mix;
      }
      pixels.data[i + 3] = 255;
    }
  }
  lg.putImageData(pixels, 0, 0);

  const { x, w, h, base: ground } = sf;
  const T = ground - h;
  const L = x - w / 2;
  const R = x + w / 2;
  const apex = T + w * 0.15;
  const bottom = T + w * 0.6 + h * 0.09;
  const wallTop = T + w * 0.6;
  const inset = (w * 0.07 * (ground - bottom)) / (ground - wallTop) + 0.5;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(L + inset, bottom);
  ctx.lineTo(L + w * 0.07 + 0.5, wallTop);
  ctx.quadraticCurveTo(x, T - w * 0.3 + 0.5, R - w * 0.07 - 0.5, wallTop);
  ctx.lineTo(R - inset, bottom);
  ctx.closePath();
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = 0.92;
  ctx.drawImage(led, L, apex, w, bottom - apex);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(20, 10, 40, 0.35)";
  for (let i = 1; i < 6; i++) ctx.fillRect(L, apex + ((bottom - apex) * i) / 6, w, 0.7);
  ctx.restore();

  let rs = 0;
  let gs = 0;
  let bs = 0;
  const n = COLS * ROWS;
  for (let i = 0; i < n * 4; i += 4) {
    rs += pixels.data[i];
    gs += pixels.data[i + 1];
    bs += pixels.data[i + 2];
  }
  const cx = x;
  const cy = (apex + bottom) / 2;
  const radius = w * 1.4;
  const glow = ctx.createRadialGradient(cx, cy, w * 0.2, cx, cy, radius);
  glow.addColorStop(0, `rgba(${rs / n | 0}, ${gs / n | 0}, ${bs / n | 0}, ${P.crownGlow})`);
  glow.addColorStop(1, `rgba(${rs / n | 0}, ${gs / n | 0}, ${bs / n | 0}, 0)`);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
