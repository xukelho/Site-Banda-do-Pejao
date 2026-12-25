import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const sortNames = new Intl.Collator("pt", { numeric: true }).compare;
const image = /\.(avif|gif|jpe?g|png|webp)$/i;
const text = value => typeof value === "string" ? value.trim() : "";

function entries(root, parse, warn) {
  const result = [];
  if (!existsSync(root)) return result;
  for (const dir of readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory() || dir.name.startsWith(".")) continue;
    const folder = join(root, dir.name);
    try {
      const files = readdirSync(folder, { withFileTypes: true })
        .filter(f => f.isFile() && !f.name.startsWith(".")).map(f => f.name).sort(sortNames);
      const json = files.filter(name => /\.json$/i.test(name));
      if (json.length !== 1) throw Error("É necessário um único ficheiro JSON.");
      const raw = JSON.parse(readFileSync(join(folder, json[0]), "utf8").replace(/^\uFEFF/, ""));
      const data = Object.fromEntries(Object.entries(raw).map(([field, value]) => [
        field.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), value,
      ]));
      const title = text(data.titulo);
      if (!title) throw Error("Falta o título.");
      const order = data.ordem ?? 0;
      if (!Number.isFinite(order)) throw Error("Ordem deve ser um número.");
      const item = parse({ data, title, files, folder });
      result.push({ order, name:dir.name, item });
    } catch (error) {
      warn(folder + ": " + error.message);
    }
  }
  return result.sort((a,b) => a.order - b.order || sortNames(b.name,a.name)).map(entry => entry.item);
}

function videoId(value) {
  let id = text(value);
  if (id.startsWith("https://")) {
    const url = new URL(id);
    const [type, code] = url.pathname.slice(1).split("/");
    if (url.hostname === "youtu.be") id = type;
    else if (["youtube.com","www.youtube.com","m.youtube.com"].includes(url.hostname)) {
      if (type === "watch") id = url.searchParams.get("v");
      else if (["shorts","embed","live"].includes(type)) id = code;
    }
  }
  if (!id || !/^[\w-]{11}$/.test(id)) throw Error("Ligação ou identificador do YouTube inválido.");
  return id;
}

export function readMedia(root, asset = path => path, warn = console.warn) {
  const albums = entries(join(root,"fotografias"), ({data,title,files,folder}) => {
    const images = files.filter(name => image.test(name));
    if (!images.length) throw Error("O álbum não tem imagens.");
    const caption = text(data.descricao) || title;
    return { title, items:images.map(name => ({
      title:text(data.legendas?.[name]) || caption,
      src:asset(join(folder,name)),
    })) };
  }, warn);
  const posters = entries(join(root,"cartazes"), ({title,files,folder}) => {
    const images = files.filter(name => image.test(name));
    if (images.length !== 1) throw Error("Cada cartaz deve ter uma imagem.");
    return { title, src:asset(join(folder,images[0])) };
  }, warn);
  const videos = entries(join(root,"videos"), ({data,title}) =>
    ({ title, id:videoId(data.youtube) }), warn);
  return { albums, posters, videos };
}

export function readDocuments(root, asset = path => path, warn = console.warn) {
  return entries(root, ({data,title,files,folder}) => {
    const pdf = files.filter(name => /\.pdf$/i.test(name));
    const body = text(data.texto);
    if (pdf.length > 1 || (!pdf.length && !body)) throw Error("Incluir um PDF, texto ou ambos.");
    return {
      title, detail:text(data.detalhe), section:text(data.seccao), body,
      href:pdf.length ? asset(join(folder,pdf[0])) : undefined,
    };
  }, warn);
}
