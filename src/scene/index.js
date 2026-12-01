import { reducedMotion } from "../lib/motion.js";
import { load, save } from "../lib/storage.js";
import { drawBird } from "./bird.js";
import { drawBridge } from "./bridge.js";
import { drawCrown } from "./crown.js";
import { drawCars } from "./freeway.js";
import { layout } from "./layout.js";
import { palettes } from "./palette.js";
import { drawRoom } from "./room.js";
import { drawHills, drawSky, drawSunOrMoon } from "./sky.js";
import { drawTrain } from "./train.js";

const MODE_KEY = "ensslin-mode";

function startingMode() {
  return load(MODE_KEY) || (window.matchMedia("(prefers-color-scheme: light)").matches ? "day" : "night");
}

function draw(view, t) {
  const { ctx, W, H, world } = view;
  ctx.clearRect(0, 0, W, H);
  const fill = drawSky(view, t);
  drawSunOrMoon(view, fill, t);
  drawHills(view);
  drawBridge(view, t);
  ctx.drawImage(world.skyline, 0, 0, W, H);
  drawCrown(view, t);
  ctx.drawImage(world.midground, 0, 0, W, H);
  drawCars(view, t);
  drawTrain(view, t);
  ctx.drawImage(world.trees, 0, 0, W, H);
  drawBird(view, t);
  drawRoom(view, t);
}

export function createScene({ stage, canvas, toggle, player }) {
  const mode = startingMode();
  const view = { stage, canvas, ctx: canvas.getContext("2d"), player, mode, P: palettes[mode], W: 0, H: 0, ratio: 1, world: null };
  document.body.dataset.mode = mode;
  let last = 0;

  function loop(t) {
    if (t - last > 33) {
      draw(view, t);
      last = t;
    }
    if (!reducedMotion.matches) requestAnimationFrame(loop);
  }

  const refresh = () => {
    layout(view);
    draw(view, performance.now());
  };

  function setMode(next) {
    view.mode = next === "day" ? "day" : "night";
    view.P = palettes[view.mode];
    document.body.dataset.mode = view.mode;
    save(MODE_KEY, view.mode);
    if (toggle) {
      toggle.textContent = view.mode === "day" ? "☾ night" : "☀ day";
      toggle.setAttribute("aria-label", view.mode === "day" ? "Switch to night" : "Switch to day");
    }
    refresh();
    return view.mode;
  }

  const getMode = () => view.mode;

  toggle?.addEventListener("click", () => setMode(view.mode === "day" ? "night" : "day"));
  setMode(view.mode);
  refresh();
  if (!reducedMotion.matches) requestAnimationFrame(loop);
  window.addEventListener("resize", refresh);
  document.fonts?.ready.then(refresh);
  new ResizeObserver(refresh).observe(stage);

  return { setMode, getMode };
}
