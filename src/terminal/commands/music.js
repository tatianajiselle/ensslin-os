import { cmd, controls, esc } from "../markup.js";

export function musicCommands(io) {
  const { out, gap, player } = io;
  function nowPlaying() {
    const n = player.now;
    const meta = [n.style, n.bpm ? `${n.bpm} bpm` : ""].filter(Boolean).join(" · ");
    out(`♪ now playing <span class='c'>${esc(n.name)}</span>  ${esc(meta)}`, "m");
    out(`${controls("pause", "next", "prev", "shuffle", "vol", "tracks")}${player.repeat ? " <span class='d nw'>· repeat on</span>" : ""}`);
  }

  return {
    music() {
      const playing = player.toggle();
      if (playing) nowPlaying();
      else out(`♪ paused · ${cmd("play")} to resume`, "d");
    },

    tracks() {
      const now = player.now;
      const list = player.tracks;
      out("tracks", "hi");
      const width = Math.max(...list.map((tr) => tr.name.length)) + 2;
      list.forEach((tr, i) => {
        const mark = now.playing && now.index === i ? "<span class='m'>▶</span>" : " ";
        out(`${mark} ${String(i + 1).padStart(2)}  <span class='c'>${esc(tr.name).padEnd(width)}</span>${esc(tr.style)}${tr.bpm ? ` <span class='d'>${tr.bpm} bpm</span>` : ""}`);
      });
      gap();
      out(`play 1-${list.length} · ${controls("pause", "stop", "next", "prev", "shuffle", "repeat", "vol")}`);
    },

    next() {
      player.next();
      nowPlaying();
    },

    prev() {
      player.prev();
      nowPlaying();
    },

    pause() {
      if (!player.playing) return out(`♪ already paused · ${cmd("play")} to resume`, "d");
      player.pause();
      out(`♪ paused · ${cmd("play")} to resume`, "d");
    },

    stop() {
      player.stop();
      out(`♪ stopped · ${cmd("play")} starts the track over`, "d");
    },

    vol(args) {
      const arg = (args[0] || "").toLowerCase();
      const current = Math.round(player.volume * 10);
      let next = current;
      if (arg === "up" || arg === "+") next = current + 1;
      else if (arg === "down" || arg === "-") next = current - 1;
      else if (arg) next = Number(arg);
      if (Number.isNaN(next)) return out("vol: pick 0-10, up or down", "err");
      next = Math.max(0, Math.min(10, Math.round(next)));
      if (arg) player.setVolume(next / 10);
      const muted = player.muted ? ` <span class='d'>(muted · ${cmd("unmute")})</span>` : "";
      out(`♪ volume <span class='c'>${"▮".repeat(next)}</span><span class='d'>${"▯".repeat(10 - next)}</span> ${next}/10${muted}`, "m");
      if (!arg) out(controls("vol up", "vol down", "vol 5", "mute"));
    },

    louder() {
      return io.commands.vol(["up"]);
    },

    quieter() {
      return io.commands.vol(["down"]);
    },

    mute() {
      player.setMuted(true);
      out(`♪ muted · ${cmd("unmute")} to bring it back`, "d");
    },

    unmute() {
      player.setMuted(false);
      out(`♪ sound back on at ${Math.round(player.volume * 10)}/10`, "m");
    },

    shuffle() {
      player.shuffle();
      nowPlaying();
    },

    repeat() {
      const looping = player.setRepeat(!player.repeat);
      const name = esc(player.now.name);
      out(looping ? `♪ repeat on · <span class='c'>${name}</span> will loop` : "♪ repeat off · the playlist moves on", "m");
    },

    np() {
      if (!player.playing) return out(`♪ nothing playing · ${cmd("music")} to start`, "d");
      nowPlaying();
    },

    play(args) {
      const arg = (args[0] || "").toLowerCase();
      if (arg === "offline.mp3") {
        io.commands.offline();
        if (!player.playing) player.play(0);
        return nowPlaying();
      }
      if (!arg) {
        if (!player.playing) player.play();
        return nowPlaying();
      }
      const list = player.tracks;
      let index = Number(arg) - 1;
      if (Number.isNaN(index)) index = list.findIndex((tr) => tr.name.toLowerCase().includes(arg));
      if (index < 0 || index >= list.length) return out(`play: pick 1-${list.length}, or type tracks`, "err");
      player.play(index);
      nowPlaying();
    },
  };
}
