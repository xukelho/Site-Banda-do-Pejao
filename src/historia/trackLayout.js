import { fixtures } from "../mine/geometry.js";

// The musicians occupy the right wall. Leave the first bays clear around the table.
export function trackLayout(existingFrames, count) {
  const frames = [...existingFrames];
  const first = 7;
  while (frames.length < first + count * 2 + 5) frames.push(frames.at(-1) - 2.5);
  const stops = Array.from({ length: count }, (_, i) => {
    const bay = first + i * 2;
    return [-1.5, 1.67, (frames[bay] + frames[bay + 1]) / 2];
  });
  const lamps = [...fixtures];
  for (let i = 13; i < frames.length; i += 2) lamps.push([1, frames[i]]);
  return { frames, stops, lamps };
}
