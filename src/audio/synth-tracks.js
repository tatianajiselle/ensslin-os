const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export const synthTracks = [
  {
    name: "potrero.lu",
    style: "acid techno",
    bpm: 128,
    echo: 0.75,
    play(i, t, L, { kick, hiss, tone, clap }) {
      const s = i % 16;
      const bar = Math.floor(i / 16);
      if (s % 4 === 0) kick(t);
      if (s % 4 === 2) hiss(t, { len: 0.11, peak: 0.13 });
      else if (s % 2 === 1) hiss(t, { len: 0.03, peak: 0.05 });
      if (s === 4 || s === 12) clap(t, 0.15);
      const line = [0, null, 12, 0, 3, null, 15, 0, null, 7, 0, 10, 0, 12, 3, null];
      const accent = [1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0];
      const n = line[s];
      if (n !== null) {
        const lfo = 0.5 + 0.5 * Math.sin((bar / 8) * Math.PI * 2);
        tone(t, { freq: hz(33 + n), len: L * 0.9, peak: accent[s] ? 0.2 : 0.13, cutoff: 180 + lfo * 900, sweep: accent[s] ? 1800 : 700, q: 13, send: 0.08 });
      }
      if (bar % 8 === 7 && s >= 12) hiss(t, { len: L, peak: 0.08 + (s - 12) * 0.03, hp: 3000 });
    },
  },
  {
    name: "fog_city.lu",
    style: "dub techno",
    bpm: 122,
    echo: 0.75,
    play(i, t, L, { kick, hiss, tone }) {
      const s = i % 16;
      if (s % 4 === 0) {
        kick(t, 0.9, 0.42);
        tone(t + L * 2, { type: "sine", freq: 46, len: L * 1.6, peak: 0.12, cutoff: 200 });
      }
      if (s % 4 === 2) hiss(t, { len: 0.16, peak: 0.07, hp: 6000 });
      if (s % 4 === 3) hiss(t + L * 0.15, { len: 0.03, peak: 0.04 });
      if (s === 12) hiss(t, { len: 0.2, peak: 0.12, bp: 1800, send: 0.4 });
      if (s === 6 || s === 14) {
        for (const n of [57, 60, 64, 67]) tone(t, { freq: hz(n), len: 0.18, peak: 0.05, cutoff: 900, sweep: 600, q: 2, send: 0.7, detune: n % 2 ? 6 : -6 });
      }
    },
  },
  {
    name: "bay_lights.lu",
    style: "peak-time techno",
    bpm: 132,
    echo: 0.5,
    play(i, t, L, { kick, hiss, tone, clap }) {
      const s = i % 16;
      const bar = Math.floor(i / 16);
      if (s % 4 === 0) kick(t, 1.1, 0.28);
      hiss(t, { len: 0.035, peak: s % 4 === 2 ? 0.1 : 0.045 });
      if (s % 4 === 2) hiss(t, { len: 0.22, peak: 0.05, hp: 9000 });
      if (s === 4 || s === 12) {
        clap(t, 0.1);
        hiss(t, { len: 0.16, peak: 0.12, bp: 2600 });
      }
      if (s % 4 !== 0) tone(t, { freq: hz([45, 45, 52, 45][Math.floor(s / 4)]), len: L * 0.8, peak: 0.13, cutoff: 500, sweep: 400, q: 4 });
      if (s % 2 === 0) {
        const arp = [69, 72, 76, 79, 76, 72, 69, 64];
        tone(t, { type: "square", freq: hz(arp[(i / 2) % 8]), len: L * 1.2, peak: 0.035, cutoff: 1400 + 900 * Math.sin(bar / 4), q: 5, send: 0.3 });
      }
      if (bar % 16 === 0 && s === 0) hiss(t, { len: 1.6, peak: 0.12, hp: 5000 });
    },
  },
  {
    name: "sunset.lu",
    style: "synthwave",
    bpm: 92,
    echo: 0.75,
    play(i, t, L, { kick, hiss, tone }) {
      const s = i % 16;
      const bar = Math.floor(i / 16) % 4;
      const chords = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]];
      const roots = [45, 41, 48, 43];
      const chord = chords[bar];
      if (s === 0) for (const n of chord) for (const d of [-7, 7]) tone(t, { freq: hz(n), len: L * 16, peak: 0.03, cutoff: 900, attack: 0.4, detune: d });
      if (s % 2 === 0) tone(t, { freq: hz(roots[bar] - 12 + (s % 4 === 2 ? 12 : 0)), len: L * 1.6, peak: 0.12, cutoff: 420 });
      tone(t, { type: "triangle", freq: hz(chord[[0, 1, 2, 1, 2, 0, 1, 2][s % 8]] + 12), len: L * 0.9, peak: 0.05, cutoff: 3000, send: 0.35 });
      if (s % 4 === 0) kick(t, 0.9);
      if (s === 4 || s === 12) hiss(t, { len: 0.18, peak: 0.16, bp: 1200, send: 0.3 });
      if (s % 2 === 1) hiss(t, { len: 0.04, peak: 0.04 });
    },
  },
];
