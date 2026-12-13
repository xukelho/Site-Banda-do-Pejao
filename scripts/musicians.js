import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// A fresh checkout gives every file a new mtime. Use commit dates on Pages.
function modified(path) {
  if (process.env.GITHUB_ACTIONS && !relative(process.cwd(), path).startsWith("..")) {
    const timestamp = execFileSync("git", ["log", "-1", "--format=%ct", "--", path], {
      encoding: "utf8",
    }).trim();
    if (timestamp) return Number(timestamp) * 1000;
  }
  return statSync(path).mtimeMs;
}

function newest(files, folder, warn) {
  if (files.length < 2) return files;
  const dates = new Map(files.map(file => [file, modified(join(folder, file))]));
  files.sort((a, b) => dates.get(b) - dates.get(a) || a.localeCompare(b, "pt"));
  warn(`${folder}: vários ficheiros, prioridade a "${files[0]}".`);
  return files;
}

function presentation(path) {
  const json = JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  const fields = Object.fromEntries(Object.entries(json).map(([key, value]) => [
    key.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), value,
  ]));
  const { nome, instrumento, apresentacao, ordem } = fields;
  if (typeof nome !== "string" || !nome.trim() || typeof instrumento !== "string" || !instrumento.trim()) {
    throw new Error("Nome e Instrumento são obrigatórios.");
  }
  if (apresentacao != null && typeof apresentacao !== "string") {
    throw new Error("Apresentacao deve ser texto.");
  }
  return {
    name: nome.trim(), instrument: instrumento.trim(), bio: apresentacao?.trim() ?? "",
    order: Number.isFinite(ordem) ? ordem : Number.MAX_SAFE_INTEGER,
  };
}

export function readMusicians(root, warn = console.warn) {
  const musicians = [];
  for (const dir of readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory() || dir.name.startsWith(".")) continue;
    const folder = join(root, dir.name);
    const files = readdirSync(folder, { withFileTypes: true })
      .filter(file => file.isFile() && !file.name.startsWith("."))
      .map(file => file.name);
    const profiles = newest(files.filter(name => /\.json$/i.test(name)), folder, warn);
    if (!profiles.length) warn(`${folder}: falta a apresentação JSON.`);
    for (const filename of profiles) {
      let profile;
      try {
        profile = presentation(join(folder, filename));
      } catch (error) {
        warn(`${folder}/${filename}: ${error.message}`);
        continue;
      }
      const [photo] = newest(files.filter(name => /\.(jpe?g|png|webp|avif|gif)$/i.test(name)), folder, warn);
      musicians.push({ ...profile, photo: photo && [dir.name, photo] });
      break;
    }
  }
  return musicians.sort((a,b) => a.order - b.order || a.name.localeCompare(b.name, "pt"));
}
