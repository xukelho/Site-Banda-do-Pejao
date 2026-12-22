const entries = import.meta.glob("../../historia/*/capitulo.json", { eager: true, import: "default" });
const pictures = import.meta.glob("../../historia/*/imagem.{jpg,png,webp}", { eager: true, import: "default" });

export const chapters = Object.keys(entries).sort().map(path => {
  const folder = path.slice(0, path.lastIndexOf("/"));
  const id = folder.split("/").pop();
  const image = Object.keys(pictures).find(key => key.startsWith(folder + "/"));
  return { ...entries[path], id, year: id.slice(0, 4), image: pictures[image] };
});
