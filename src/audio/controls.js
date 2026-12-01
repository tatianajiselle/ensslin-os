import { load, save } from "../lib/storage.js";

const VOLUME_KEY = "ensslin-volume";

export function createMix() {
  const saved = load(VOLUME_KEY);
  return { volume: saved === null ? 0.8 : Math.min(1, Math.max(0, Number(saved) || 0)), muted: false, repeat: false };
}

export const loudness = (mix) => (mix.muted ? 0 : mix.volume);

export function addControls(player, mix, apply) {
  Object.defineProperties(player, {
    volume: { get: () => mix.volume },
    muted: { get: () => mix.muted },
    repeat: { get: () => mix.repeat },
  });
  player.setVolume = (v) => {
    mix.volume = Math.min(1, Math.max(0, v));
    mix.muted = false;
    save(VOLUME_KEY, String(mix.volume));
    apply();
    return mix.volume;
  };
  player.setMuted = (m) => {
    mix.muted = m;
    apply();
    return m;
  };
  player.setRepeat = (r) => (mix.repeat = r);
  player.shuffle = () => {
    const n = player.tracks.length;
    let i = player.now.index;
    while (n > 1 && i === player.now.index) i = Math.floor(Math.random() * n);
    return player.play(i);
  };
  if ("mediaSession" in navigator) {
    const actions = { play: () => player.play(), pause: () => player.pause(), stop: () => player.stop(), nexttrack: () => player.next(), previoustrack: () => player.prev() };
    for (const [action, fn] of Object.entries(actions)) {
      try {
        navigator.mediaSession.setActionHandler(action, fn);
      } catch {}
    }
  }
  return player;
}

export function showSession(now) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.playbackState = now.playing ? "playing" : "paused";
  if (window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: now.name, artist: now.style, album: "ensslin/os" });
}
