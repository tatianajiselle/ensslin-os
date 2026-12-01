import { addControls, loudness, showSession } from "./controls.js";

export function createFilePlayer(files, mix) {
  const audio = new Audio();
  audio.preload = "auto";
  const state = { on: false, track: 0 };
  let ac = null;
  let analyser = null;
  let level = null;
  let volume = null;
  let bins = null;
  let slow = 0;
  let env = 0;
  const info = (i) => ({ name: files[i].title, style: files[i].artist || "", bpm: files[i].bpm || null });

  function connect() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    analyser = ac.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    bins = new Uint8Array(analyser.frequencyBinCount);
    level = ac.createGain();
    volume = ac.createGain();
    volume.gain.value = loudness(mix);
    ac.createMediaElementSource(audio).connect(level).connect(analyser).connect(volume).connect(ac.destination);
  }

  const player = {
    tracks: files.map((_, i) => info(i)),
    get playing() {
      return state.on;
    },
    get now() {
      return { index: state.track, ...info(state.track), playing: state.on };
    },
    beat() {
      if (!state.on || !analyser) return 0;
      analyser.getByteFrequencyData(bins);
      const top = Math.max(2, Math.round((150 / (ac.sampleRate / 2)) * bins.length));
      let sum = 0;
      for (let i = 0; i < top; i++) sum += bins[i];
      const loud = sum / top / 255;
      const track = files[state.track];
      if (track.bpm && typeof track.offset === "number") {
        slow = Math.max(loud, slow * 0.9995);
        const gate = slow > 0.05 ? Math.max(0, Math.min(1, (loud / slow - 0.55) * 3)) : 1;
        const beatLen = 60 / track.bpm;
        const phase = ((((audio.currentTime - track.offset) % beatLen) + beatLen) % beatLen) / beatLen;
        return Math.exp(-phase * 7) * gate;
      }
      slow += (loud - slow) * 0.05;
      const hit = Math.max(0, Math.min(1, (loud - slow * 1.05) * 6));
      env = Math.max(hit, env * 0.82);
      return env;
    },
    async play(index = state.track) {
      connect();
      const next = ((index % files.length) + files.length) % files.length;
      if (next !== state.track || !audio.src) audio.src = files[next].src;
      state.track = next;
      state.on = true;
      level.gain.setValueAtTime(files[next].gain ?? 1, ac.currentTime);
      document.body.classList.add("playing");
      await ac.resume();
      try {
        await audio.play();
      } catch {
        state.on = false;
        document.body.classList.remove("playing");
      }
      showSession(player.now);
      return player.now;
    },
    pause() {
      audio.pause();
      state.on = false;
      document.body.classList.remove("playing");
      showSession(player.now);
      return player.now;
    },
    stop() {
      player.pause();
      audio.currentTime = 0;
      return player.now;
    },
    toggle() {
      if (state.on) player.pause();
      else player.play();
      return state.on;
    },
    next() {
      audio.src = "";
      return player.play(state.track + 1);
    },
    prev() {
      audio.src = "";
      return player.play(state.track - 1);
    },
  };

  audio.addEventListener("ended", () => {
    if (!mix.repeat) return player.next();
    audio.currentTime = 0;
    audio.play();
  });

  return addControls(player, mix, () => volume && volume.gain.setTargetAtTime(loudness(mix), ac.currentTime, 0.05));
}
