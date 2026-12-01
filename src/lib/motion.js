export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));
