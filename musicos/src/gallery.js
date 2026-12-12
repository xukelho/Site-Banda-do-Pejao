import { roster } from "./roster.js";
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

// Source rectangles in assets/musicos.png. Related instruments share an engraving.
const clarinet = [710, 0, 1064, 375];
const saxophone = [0, 360, 333, 715];
const illustrations = {
  Flauta: ["Madeiras", [0, 0, 349, 358]],
  Clarinete: ["Madeiras", clarinet],
  "Clarinete Baixo": ["Madeiras", clarinet],
  Oboé: ["Madeiras", [350, 0, 708, 360]],
  Fagote: ["Madeiras", [1066, 0, 1448, 365]],
  "Saxofone Alto": ["Madeiras", saxophone],
  "Saxofone Tenor": ["Madeiras", saxophone],
  "Saxofone Barítono": ["Madeiras", saxophone],
  Trompete: ["Metais", [687, 375, 1071, 711]],
  Trompa: ["Metais", [334, 366, 683, 715]],
  Trombone: ["Metais", [1072, 366, 1448, 715]],
  Bombardino: ["Metais", [0, 716, 321, 1086]],
  Tuba: ["Metais", [323, 716, 695, 1086]],
  Percussão: ["Percussão", [693, 718, 1050, 1086]],
};

export const gallery = Object.entries(roster).map(([name, musicians], index) => {
  const [family, bounds] = illustrations[name];
  return { name, family, musicians, bounds, position: framePosition(index) };
});

const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const members = gallery.flatMap(({ musicians }, index) =>
  musicians.map(name => ({ name, index, search: normalize(name) }))
);

export function findMusicians(query) {
  const terms = normalize(query.trim()).split(/\s+/);
  return members.filter(({ search }) => terms.every(term => search.includes(term)));
}
