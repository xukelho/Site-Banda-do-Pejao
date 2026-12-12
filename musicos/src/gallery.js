import { frames } from "../../src/mine/geometry.js";

export const frameWidth = 0.68;
export const frameHeight = 0.86;
const gap = 0.18;

export function framePosition(index) {
  // Centre each pair in the actual span, starting beside the table.
  const bay = 4 + Math.floor(index / 2);
  const centre = (frames[bay] + frames[bay + 1]) / 2;
  const offset = (index % 2 === 0 ? 1 : -1) * (frameWidth + gap) / 2;
  return [2.12, 1.52, centre + offset];
}

// Provisional instrument order. One illustration per section.
// Each rectangle is [left, top, right, bottom] in assets/musicos.png.
export const gallery = [
  ["Flauta transversal", "Madeiras", [0, 0, 349, 358]],
  ["Oboé", "Madeiras", [350, 0, 708, 360]],
  ["Clarinete", "Madeiras", [710, 0, 1064, 375]],
  ["Fagote", "Madeiras", [1066, 0, 1448, 365]],
  ["Saxofone", "Madeiras", [0, 360, 333, 715]],
  ["Trompa", "Metais", [334, 366, 683, 715]],
  ["Trompete", "Metais", [687, 375, 1071, 711]],
  ["Trombone", "Metais", [1072, 366, 1448, 715]],
  ["Bombardino", "Metais", [0, 716, 321, 1086]],
  ["Tuba", "Metais", [323, 716, 695, 1086]],
  ["Caixa", "Percussão", [693, 718, 1050, 1086]],
  ["Pratos", "Percussão", [1052, 720, 1448, 1086]],
].map(([name, family, bounds], index) => ({
  name, family, bounds, position: framePosition(index),
}));
