import { track } from "../lib/analytics.js";
import { reducedMotion, wait } from "../lib/motion.js";
import { aliases } from "./aliases.js";
import { funCommands } from "./commands/fun.js";
import { musicCommands } from "./commands/music.js";
import { profileCommands } from "./commands/profile.js";
import { systemCommands } from "./commands/system.js";
import { FILES } from "./content.js";
import { flyIntoDrive } from "./disks.js";
import { createKeyboard } from "./keyboard.js";
import { PROMPT, esc } from "./markup.js";

const BOOT_LINES = [
  ["ENSSLIN BIOS v20.26   (c) 1995-2026", "hi"],
  ["cpu: computer engineering, syracuse '17 .... <span class='ok'>ok</span>"],
  ["memory: 4 engineers, 1 messaging platform .. <span class='ok'>ok</span>"],
  ["drives: A: floppy   B: bunny ............... <span class='ok'>ok</span>"],
  ["loading kernel ............................ <span class='ok'>ok</span>"],
  ["mounting /home/tatiana .................... <span class='ok'>ok</span>"],
];

export function createTerminal({ player, scene, soundsharkKey }) {
  const $ = (id) => document.getElementById(id);
  const screen = $("screen");
  const term = $("term");
  const promptLine = $("prompt-line");
  const typed = $("typed");
  const sink = $("sink");
  const wake = $("wake");
  const powerBtn = $("power");
  const powerLed = $("power-led");
  const driveLed = $("drive-led");
  const keyboard = createKeyboard($("keyboard"));

  let on = false;
  let busy = false;
  const history = [];
  let cursor = 0;
  let stageVisible = true;

  function out(html = "", cls = "") {
    const div = document.createElement("div");
    div.className = `line ${cls}`.trim();
    div.innerHTML = html;
    if (!html.startsWith("<div")) {
      const text = div.textContent;
      const hang = text.match(/^ +/) || text.match(/^\S.*?  +(?=\S)/);
      if (hang && hang[0].length <= 20) {
        div.style.paddingLeft = `${hang[0].length}ch`;
        div.style.textIndent = `-${hang[0].length}ch`;
      }
    }
    term.append(div);
    term.scrollTop = term.scrollHeight;
    return div;
  }

  const gap = () => out("", "gap");

  async function blinkDrive(ms = 500) {
    driveLed.classList.add("on");
    await wait(ms);
    driveLed.classList.remove("on");
  }

  const io = {
    out,
    gap,
    blinkDrive,
    openTab: (url) => window.open(url, "_blank", "noopener"),
    player,
    scene,
    soundsharkKey,
    screen,
    history,
    clearScreen: () => {
      term.innerHTML = "";
    },
    powerOff: () => powerOff(),
    commands: null,
  };
  const commands = { ...profileCommands(io), ...musicCommands(io), ...systemCommands(io), ...funCommands(io) };
  io.commands = commands;

  async function run(raw) {
    const line = raw.trim();
    const echo = out(`${PROMPT} ${esc(line)}`, "echo");
    if (!line) return;
    history.push(line);
    cursor = history.length;
    const [name, ...args] = line.split(/\s+/);
    const key = aliases[name.toLowerCase()] || name.toLowerCase();
    const fn = commands[key];
    if (!fn) {
      track("command", { name: "unknown", typed: name.toLowerCase().slice(0, 24) });
      out(`command not found: ${esc(name)}. try help`, "err");
      return;
    }
    track("command", args.length ? { name: key, arg: args.join(" ").toLowerCase().slice(0, 40) } : { name: key });
    driveLed.classList.add("on");
    setTimeout(() => driveLed.classList.remove("on"), 120);
    await fn(args);
    const em = parseFloat(getComputedStyle(term).fontSize);
    const overflow = term.scrollHeight - echo.offsetTop - term.clientHeight;
    term.scrollTop = overflow > em * 3 ? echo.offsetTop - em * 0.6 : term.scrollHeight;
  }

  const setTyped = (v) => {
    typed.textContent = v;
  };

  async function submit() {
    const v = sink.value;
    sink.value = "";
    setTyped("");
    busy = true;
    await run(v);
    busy = false;
  }

  function complete() {
    const v = sink.value;
    const parts = v.split(/\s+/);
    const pool = parts.length > 1 ? FILES.map((f) => f.replace(/\/$/, "")) : [...Object.keys(commands), ...Object.keys(aliases)];
    const last = parts[parts.length - 1].toLowerCase();
    const hits = [...new Set(pool.filter((p) => p.startsWith(last)))].sort();
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0];
      sink.value = parts.join(" ") + (parts.length === 1 ? " " : "");
    } else if (hits.length > 1) {
      out(`${PROMPT} ${esc(v)}`, "echo");
      out(hits.join("   "), "d");
    }
    setTyped(sink.value);
  }

  async function typeAndRun(command) {
    if (!on) await powerOn();
    while (busy) await wait(50);
    busy = true;
    sink.value = "";
    setTyped("");
    for (const ch of command) {
      setTyped(typed.textContent + ch);
      await keyboard.tap(ch);
      await wait(reducedMotion.matches ? 0 : 28);
    }
    await keyboard.tap("Enter");
    setTyped("");
    await run(command);
    busy = false;
  }

  async function suggest(command) {
    for (const ch of command) {
      if (busy || !on || sink.value.length >= command.length) return;
      sink.value += ch;
      setTyped(sink.value);
      await keyboard.tap(ch);
      await wait(reducedMotion.matches ? 0 : 70);
    }
  }

  async function boot() {
    busy = true;
    on = true;
    term.innerHTML = "";
    screen.classList.remove("off", "powering-off");
    screen.classList.add("booting");
    wake.hidden = true;
    powerLed.classList.add("on");
    powerBtn.setAttribute("aria-label", "Power off");
    setTimeout(() => screen.classList.remove("booting"), 500);
    await wait(350);
    for (const [l, c] of BOOT_LINES) {
      out(l, c);
      driveLed.classList.toggle("on");
      await wait(170);
    }
    driveLed.classList.remove("on");
    await wait(380);
    term.innerHTML = "";
    commands.tfetch();
    gap();
    out("welcome. type <span class='hi'>help</span>, or click a floppy disk.", "c");
    out("♪ the speaker's ready. <span class='hi'>click anywhere</span> or press <span class='hi'>enter</span> to turn it on", "m");
    promptLine.hidden = false;
    term.scrollTop = 0;
    busy = false;
    if (!player.playing) await suggest("music");
  }

  const powerOn = () => boot();

  function powerOff() {
    on = false;
    busy = false;
    sink.blur();
    promptLine.hidden = true;
    screen.classList.add("powering-off");
    powerLed.classList.remove("on");
    powerBtn.setAttribute("aria-label", "Power on");
    if (player.playing) player.toggle();
    setTimeout(() => {
      screen.classList.add("off");
      screen.classList.remove("powering-off");
      term.innerHTML = "";
      wake.hidden = false;
    }, reducedMotion.matches ? 0 : 520);
  }

  sink.addEventListener("input", () => {
    if (busy || !on) {
      sink.value = "";
      return;
    }
    setTyped(sink.value);
  });

  sink.addEventListener("keydown", (e) => {
    if (!on || busy) {
      if (e.key !== "Tab") e.preventDefault();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      cursor = Math.max(0, cursor - 1);
      sink.value = history[cursor] || "";
      setTyped(sink.value);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      cursor = Math.min(history.length, cursor + 1);
      sink.value = history[cursor] || "";
      setTyped(sink.value);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      commands.clear();
    }
  });

  sink.addEventListener("focus", () => screen.classList.add("focused"));
  sink.addEventListener("blur", () => screen.classList.remove("focused"));

  screen.addEventListener("click", (e) => {
    if (e.target.closest("a, .wake, [data-cmd]")) return;
    if (on) sink.focus({ preventScroll: true });
  });

  new IntersectionObserver(([entry]) => (stageVisible = entry.isIntersecting && entry.intersectionRatio > 0.4), { threshold: [0, 0.4, 1] }).observe($("rig"));

  document.addEventListener("keydown", (e) => {
    keyboard.press(e.key, true);
    if (document.activeElement === sink || !on || !stageVisible) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("a, button, input, textarea")) return;
    if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter" || e.key === "ArrowUp") {
      sink.focus({ preventScroll: true });
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    }
  });

  document.addEventListener("keyup", (e) => keyboard.press(e.key, false));
  window.addEventListener("blur", () => keyboard.releaseAll());

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='http']");
    if (a && a.hostname !== location.hostname) track("link", { to: a.hostname.replace(/^www\./, "") });
  });

  document.querySelectorAll("[data-run]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (btn.classList.contains("disk")) {
        if (btn.classList.contains("away")) return;
        track("disk", { name: btn.dataset.run });
        await flyIntoDrive(btn, blinkDrive);
      }
      typeAndRun(btn.dataset.run);
    });
  });

  document.addEventListener("click", (e) => {
    if (!on || busy || player.playing) return;
    if (sink.value.trim() !== "music") return;
    if (e.target.closest("a, button, input, .disk, [data-cmd]")) return;
    submit();
  });

  term.addEventListener("click", (e) => {
    const target = e.target.closest("[data-cmd]");
    if (!target || busy || !on) return;
    e.stopPropagation();
    const command = target.dataset.cmd;
    if (sink.value.trim() === command) submit();
    else typeAndRun(command);
  });

  powerBtn.addEventListener("click", () => {
    track("power", { to: on ? "off" : "on" });
    on ? powerOff() : powerOn();
  });
  wake.addEventListener("click", () => powerOn());

  boot();
}
