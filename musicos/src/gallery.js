export const supportSpacing = 1.8;
export const supportDepth = 0.14;
export const supportZ = index => 7 - index * supportSpacing;

// The fifth support is just before the table. Read each bay from
// the entrance towards the back of the tunnel, top row first.
export const frameWidth = 0.68;
export const frameHeight = 0.86;
const columns = 2;
const rows = 1;
const gap = 0.1;
const inset = (supportSpacing - columns * frameWidth - (columns - 1) * gap) / 2;

export function framePosition(index) {
  const bay = Math.floor(index / (columns * rows));
  const column = index % columns;
  const row = Math.floor(index / columns) % rows;
  const z = supportZ(4 + bay) - inset - frameWidth / 2 - column * (frameWidth + gap);
  return [3.03, 1.51 - row * (frameHeight + gap), z];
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
