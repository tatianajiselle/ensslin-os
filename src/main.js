import { createPlayer } from "./audio/index.js";
import { createScene } from "./scene/index.js";
import { createTerminal } from "./terminal/index.js";

const player = createPlayer(window.TRACKS);
const scene = createScene({
  stage: document.querySelector(".stage"),
  canvas: document.querySelector(".sky"),
  toggle: document.getElementById("mode-toggle"),
  player,
});
createTerminal({ player, scene, soundsharkKey: window.SOUNDSHARK_KEY });
