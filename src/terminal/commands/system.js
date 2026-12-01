import { wait } from "../../lib/motion.js";
import { FILES } from "../content.js";
import { esc } from "../markup.js";

export function systemCommands(io) {
  const { out, gap, scene, screen, history, clearScreen, powerOff } = io;
  const THEMES = ["pink", "cyan", "mint", "amber"];
  let theme = 0;

  return {
    help() {
      const list = [
        ["whoami", "who's this"],
        ["now", "current work"],
        ["projects", "what I'm building"],
        ["soundshark", "my main project"],
        ["community", "talks, writing"],
        ["offline", "away from keys"],
        ["contact", "say hello"],
        ["resume", "open resume.pdf"],
        ["tfetch", "system info"],
        ["music", "speaker on / off"],
        ["tracks", "techno playlist"],
        ["next / prev", "skip tracks"],
        ["pause / play", "hold the beat"],
        ["vol 0-10", "louder, quieter"],
        ["theme", "change phosphor"],
        ["sky", "day or night"],
        ["bunny", "important"],
        ["ls / cat", "browse files"],
        ["clear", "clean screen"],
        ["shutdown", "power off"],
      ];
      out("available commands:", "hi");
      out(`<div class="help">${list.map(([c, d]) => `<span><b>${c}</b> <span class="d">${d}</span></span>`).join("")}</div>`);
      gap();
      out("tip: ↑ ↓ for history, tab to complete. or click a floppy.", "d");
    },

    theme(args) {
      const pick = args[0] ? THEMES.indexOf(args[0]) : (theme + 1) % THEMES.length;
      if (pick < 0) return out(`theme: pick one of ${THEMES.join(", ")}`, "err");
      screen.classList.remove(`ph-${THEMES[theme]}`);
      theme = pick;
      screen.classList.add(`ph-${THEMES[theme]}`);
      out(`phosphor set to ${THEMES[theme]}`, "hi");
    },

    sky(args) {
      const map = { day: "day", dusk: "day", sun: "day", night: "night", moon: "night" };
      const want = args[0] ? map[args[0]] : scene.getMode() === "day" ? "night" : "day";
      if (!want) return out("sky: pick day or night", "err");
      const now = scene.setMode(want);
      out(now === "night" ? "☾ night over potrero hill" : "☀ golden hour over potrero hill", "hi");
    },

    moon() {
      return io.commands.sky(["night"]);
    },

    sun() {
      return io.commands.sky(["day"]);
    },

    ls() {
      out(FILES.map((f) => (f.endsWith("/") ? `<span class='hi'>${f}</span>` : f)).join("   "));
    },

    cat(args) {
      const f = args[0];
      if (!f) return out("cat: which file? try ls", "err");
      if (f === "now.log") return io.commands.now();
      if (f === "community.txt") return io.commands.community();
      if (f === "contact.sh") return io.commands.contact();
      if (f === "resume.pdf") return io.commands.resume();
      if (f === "projects" || f === "projects/") return out("cat: projects/: is a directory. try: projects", "err");
      if (f === "offline.mp3") return out("cat: offline.mp3: binary file. try: play offline.mp3", "err");
      out(`cat: ${esc(f)}: no such file`, "err");
    },

    date() {
      out(new Date().toString());
    },

    echo(args) {
      out(esc(args.join(" ")));
    },

    history() {
      history.forEach((h, i) => out(`${String(i + 1).padStart(3)}  ${esc(h)}`));
    },

    clear() {
      clearScreen();
    },

    async shutdown() {
      out("goodbye ✿", "hi");
      await wait(500);
      powerOff();
    },
  };
}
