import { frames as initialFrames } from "../mine/geometry.js";

export const frameWidth = .36;
export const frameHeight = .45;
export const frameDepth = .05;
const gap = .10;
const columns = 4;
const capacity = columns * 2;
const firstBay = 4;
const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function createGallery(profiles) {
  const sections = new Map();
  for (const profile of profiles) {
    const key = normalize(profile.instrument);
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(profile);
  }

  const frames = [...initialFrames];
  const walls = [];
  const members = [];
  for (const section of sections.values()) {
    let wall = walls.at(-1);
    // Avoid starting a long section in the last one or two free slots.
    const remaining = capacity - (wall?.members.length ?? capacity);
    if (remaining < section.length && remaining <= 2) wall = null;
    for (const profile of section) {
      if (!wall || wall.members.length === capacity) {
        const bay = firstBay + walls.length;
        if (bay + 1 >= frames.length) frames.push(frames.at(-1) - 2.5);
        const z = (frames[bay] + frames[bay + 1]) / 2;
        wall = { position: [2.12, 1.64, z], members: [] };
        walls.push(wall);
      }
      const words = profile.name.split(/\s+/);
      const shortName = words.length === 1 ? profile.name : words[0] + " " + words.at(-1);
      const member = {
        ...profile, shortName,
        initials: shortName.split(" ").map(word => word[0]).join(""),
        search: normalize(profile.name + " " + profile.instrument),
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
  return { frames, members, walls };
}

export function findMusicians(members, query) {
  const terms = normalize(query.trim()).split(/\s+/);
  return members.filter(({ search }) => terms.every(term => search.includes(term)));
}
