import { sectionPaths } from "./arquivo/sections.js";

const paths = {
  ...sectionPaths,
  home: "",
  musicians: "musicos/",
  agenda: "calendario/",
  carris: "historia/carris/",
  album: "historia/album/",
};

export function readRoute({ pathname, hash }, base) {
  const relative = pathname.slice(base.length).replace(/(\/)?index\.html$/, "").replace(/\/$/, "");
  const section = Object.keys(paths).find(key => paths[key].replace(/\/$/, "") === relative) ?? "home";
  return { section, chapter: hash.slice(1) };
}

export function routeUrl(base, section, chapter) {
  const anchor = (section === "carris" || section === "album") && chapter ? "#" + chapter : "";
  return base + paths[section] + anchor;
}
