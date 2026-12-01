export const rand = (min, max) => min + Math.random() * (max - min);

export const pick = (list) => list[(Math.random() * list.length) | 0];
