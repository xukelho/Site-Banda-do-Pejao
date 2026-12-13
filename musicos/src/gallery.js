import { roster } from "./roster.js";
import { frames } from "../../src/mine/geometry.js";

export const frameWidth = .36;
export const frameHeight = .45;
export const frameDepth = .05;
const gap = .10;
const columns = 4;
const capacity = columns * 2;
const firstBay = 4;
const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const gallery = Object.entries(roster).map(([name, musicians]) => ({ name, musicians }));

// Avoid starting a long section in the last one or two free slots.
export const walls = [];
export const members = [];
for (const [index, section] of gallery.entries()) {
  let wall = walls.at(-1);
  const remaining = capacity - (wall?.members.length ?? capacity);
  if (remaining < section.musicians.length && remaining <= 2) wall = null;
  for (const item of section.musicians) {
    if (!wall || wall.members.length === capacity) {
      const bay = firstBay + walls.length;
      if (bay + 1 >= frames.length) throw new Error("Falta espaço na mina para os quadros.");
      const z = (frames[bay] + frames[bay + 1]) / 2;
      wall = { position: [2.12, 1.64, z], members: [] };
      walls.push(wall);
    }
    const { name, photo, bio } = typeof item === "string" ? { name: item } : item;
    const words = name.split(" ");
    const shortName = words.length === 1 ? name : words[0] + " " + words.at(-1);
    const member = {
      name, shortName, photo, bio, instrument: section.name, index,
      initials: shortName.split(" ").map(word => word[0]).join(""),
      search: normalize(name + " " + section.name),
      wall: walls.length - 1, id: members.length,
    };
    wall.members.push(member);
    members.push(member);
  }
}

for (const wall of walls) {
  const [x,y,z] = wall.position;
  wall.title = [...new Set(wall.members.map(member => member.instrument))].join(" · ");
  wall.members.forEach((member, slot) => {
    const row = Math.floor(slot / columns);
    const length = Math.min(columns, wall.members.length - row * columns);
    const dx = (slot % columns - (length - 1) / 2) * (frameWidth + gap);
    const dy = (wall.members.length <= columns ? 0 : .5 - row) * (frameHeight + gap);
    member.position = [x, y + dy, z + dx];
  });
}

export function findMusicians(query) {
  const terms = normalize(query.trim()).split(/\s+/);
  return members.filter(({ search }) => terms.every(term => search.includes(term)));
}
