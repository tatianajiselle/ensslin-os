import { addControls, loudness, showSession } from "./controls.js";
import { synthTracks } from "./synth-tracks.js";

export function createSynthPlayer(mix) {
  const state = { on: false, track: 0, step: 0, next: 0, timer: null, origin: 0 };
  let ac = null;
  let master = null;
  let echo = null;
  let noise = null;

  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = 0;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master.connect(comp).connect(ac.destination);

    echo = ac.createDelay(2);
    const feedback = ac.createGain();
    feedback.gain.value = 0.35;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2400;
    echo.connect(filter).connect(feedback).connect(echo);
    filter.connect(master);

    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function send(amp, amount) {
    if (!amount) return;
    const s = ac.createGain();
    s.gain.value = amount;
    amp.connect(s).connect(echo);
  }

  function tone(t, { type = "sawtooth", freq, len, peak, cutoff = 2000, q = 1, sweep = 0, send: wet = 0, detune = 0, attack = 0.005 }) {
    const osc = ac.createOscillator();
    const filt = ac.createBiquadFilter();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    filt.type = "lowpass";
    filt.Q.value = q;
    filt.frequency.setValueAtTime(cutoff + sweep, t);
    filt.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff), t + Math.max(0.03, len * 0.8));
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peak, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(filt).connect(amp).connect(master);
    send(amp, wet);
    osc.start(t);
    osc.stop(t + len + 0.05);
  }

  function kick(t, punch = 1, decay = 0.32) {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.frequency.setValueAtTime(150 * punch, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    amp.gain.setValueAtTime(0.9, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + decay + 0.02);
  }

  function hiss(t, { len, peak, hp = 7000, bp = 0, send: wet = 0 }) {
    const src = ac.createBufferSource();
    const filt = ac.createBiquadFilter();
    const amp = ac.createGain();
    src.buffer = noise;
    filt.type = bp ? "bandpass" : "highpass";
    filt.frequency.value = bp || hp;
    if (bp) filt.Q.value = 1.2;
    amp.gain.setValueAtTime(peak, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(filt).connect(amp).connect(master);
    send(amp, wet);
    src.start(t, Math.random() * 0.5);
    src.stop(t + len + 0.02);
  }

  function clap(t, wet = 0.2) {
    for (const d of [0, 0.011, 0.022]) hiss(t + d, { len: 0.12, peak: 0.28, bp: 1400, send: wet });
  }

  const voices = { kick, hiss, tone, clap };
  const stepLength = () => 60 / synthTracks[state.track].bpm / 4;

  function pump() {
    const track = synthTracks[state.track];
    const L = stepLength();
    while (state.next < ac.currentTime + 0.12) {
      track.play(state.step, state.next, L, voices);
      state.next += L;
      state.step++;
    }
  }

  function begin() {
    const track = synthTracks[state.track];
    echo.delayTime.setValueAtTime((60 / track.bpm) * track.echo, ac.currentTime);
    state.step = 0;
    state.next = ac.currentTime + 0.08;
    state.origin = state.next;
    clearInterval(state.timer);
    state.timer = setInterval(pump, 25);
    pump();
  }

  const player = {
    tracks: synthTracks.map(({ name, style, bpm }) => ({ name, style, bpm })),
    get playing() {
      return state.on;
    },
    get now() {
      const { name, style, bpm } = synthTracks[state.track];
      return { index: state.track, name, style, bpm, playing: state.on };
    },
    beat() {
      if (!state.on || !ac) return 0;
      const beatLen = 60 / synthTracks[state.track].bpm;
      const phase = (((ac.currentTime - state.origin) % beatLen) + beatLen) % beatLen / beatLen;
      return Math.exp(-phase * 7);
    },
    async play(index = state.track) {
      if (!ac) init();
      state.track = ((index % synthTracks.length) + synthTracks.length) % synthTracks.length;
      state.on = true;
      document.body.classList.add("playing");
      await ac.resume();
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0.55 * loudness(mix), ac.currentTime, 0.3);
      begin();
      showSession(player.now);
      return player.now;
    },
    stop() {
      if (!ac) return player.now;
      state.on = false;
      document.body.classList.remove("playing");
      clearInterval(state.timer);
      master.gain.setTargetAtTime(0, ac.currentTime, 0.12);
      setTimeout(() => {
        if (!state.on) ac.suspend();
      }, 800);
      showSession(player.now);
      return player.now;
    },
    pause() {
      return player.stop();
    },
    toggle() {
      if (state.on) player.stop();
      else player.play();
      return state.on;
    },
    next() {
      return player.play(state.track + 1);
    },
    prev() {
      return player.play(state.track - 1);
    },
  };

  return addControls(player, mix, () => ac && state.on && master.gain.setTargetAtTime(0.55 * loudness(mix), ac.currentTime, 0.05));
}
