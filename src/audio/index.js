import { createMix } from "./controls.js";
import { createFilePlayer } from "./file-player.js";
import { createSynthPlayer } from "./synth.js";

export function createPlayer(tracks) {
  const files = Array.isArray(tracks) ? tracks.filter((t) => t && t.src) : [];
  const mix = createMix();
  return files.length ? createFilePlayer(files, mix) : createSynthPlayer(mix);
}
