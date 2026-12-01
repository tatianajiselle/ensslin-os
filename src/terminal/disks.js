import { reducedMotion } from "../lib/motion.js";

export async function flyIntoDrive(disk, blinkDrive) {
  const slot = document.querySelector(".slot");
  if (reducedMotion.matches || !slot || !disk.animate) {
    blinkDrive(700);
    return;
  }
  const from = disk.getBoundingClientRect();
  const to = slot.getBoundingClientRect();
  const ghost = disk.cloneNode(true);
  ghost.classList.add("disk-ghost");
  ghost.removeAttribute("style");
  ghost.style.setProperty("--label", disk.style.getPropertyValue("--label"));
  ghost.style.setProperty("--disk", `${from.width}px`);
  Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.append(ghost);
  disk.classList.add("away");

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const lift = -from.height * 1.1;
  const flight = ghost.animate(
    [
      { transform: "translate(0, 0) rotate(0deg)", offset: 0 },
      { transform: `translate(0, ${lift}px) rotate(-4deg)`, offset: 0.22, easing: "cubic-bezier(.3,.7,.4,1)" },
      { transform: `translate(${dx}px, ${dy - from.height * 0.75}px) rotate(0deg) scale(0.95)`, offset: 0.68, easing: "ease-in-out" },
      { transform: `translate(${dx}px, ${dy - from.height * 0.5}px) perspective(300px) rotateX(55deg) scale(0.92)`, offset: 0.82 },
      { transform: `translate(${dx}px, ${dy}px) perspective(300px) rotateX(86deg) scale(0.86, 0.6)`, opacity: 0.2, offset: 1 },
    ],
    { duration: 1050, easing: "linear", fill: "forwards" }
  );
  await Promise.race([flight.finished, new Promise((r) => setTimeout(r, 1400))]);
  ghost.remove();
  blinkDrive(700);
  setTimeout(() => {
    disk.classList.remove("away");
    disk.animate(
      [
        { transform: `translateY(${-from.height}px)`, opacity: 0 },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: 420, easing: "cubic-bezier(.2,.8,.3,1.2)" }
    );
  }, 900);
}
