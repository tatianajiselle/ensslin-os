import { wait } from "../lib/motion.js";

const ROWS = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", { k: "backspace", l: "del", c: "w2" }],
  [{ k: "tab", l: "tab", c: "w15" }, "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  [{ k: "capslock", l: "caps", c: "w2" }, "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", { k: "enter", l: "enter", c: "w2" }],
  [{ k: "shift", l: "shift", c: "w2" }, "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", { k: "shift", l: "shift", c: "w2" }],
  [{ k: "control", l: "ctrl", c: "w15" }, { k: "alt", l: "alt", c: "w15" }, { k: " ", l: "", c: "space" }, { k: "arrowleft", l: "◀" }, { k: "arrowup", l: "▲" }, { k: "arrowdown", l: "▼" }, { k: "arrowright", l: "▶" }],
];

const SHIFTED = { "~": "`", "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", _: "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" };

export function createKeyboard(el) {
  const keys = new Map();
  for (const row of ROWS) {
    const r = document.createElement("div");
    r.className = "krow";
    for (const spec of row) {
      const s = typeof spec === "string" ? { k: spec, l: spec } : spec;
      const key = document.createElement("span");
      key.className = `key ${s.c || ""}`.trim();
      key.textContent = s.l;
      r.append(key);
      if (!keys.has(s.k)) keys.set(s.k, []);
      keys.get(s.k).push(key);
    }
    el.append(r);
  }

  function press(name, down) {
    if (!name) return;
    const k = name.toLowerCase();
    const found = keys.get(SHIFTED[k] || k);
    if (found) found.forEach((key) => key.classList.toggle("down", down));
  }

  async function tap(name) {
    press(name, true);
    await wait(45);
    press(name, false);
  }

  const releaseAll = () => el.querySelectorAll(".down").forEach((key) => key.classList.remove("down"));

  return { press, tap, releaseAll };
}
