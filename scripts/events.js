import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function isMapLink(value) {
  const url = new URL(value);
  if (url.protocol !== "https:") return false;
  return ["maps.app.goo.gl", "maps.google.com", "maps.google.pt"].includes(url.hostname)
    || (["google.com", "www.google.com", "google.pt", "www.google.pt", "goo.gl"].includes(url.hostname)
      && /^\/maps(\/|$)/.test(url.pathname));
}

function readEvent(folder, name) {
  const files = readdirSync(folder, { withFileTypes: true }).filter(file => !file.name.startsWith("."));
  if (files.length !== 1 || !files[0].isFile() || !/\.json$/i.test(files[0].name)) {
    throw new Error("Cada pasta deve conter apenas um ficheiro JSON.");
  }
  const json = JSON.parse(readFileSync(join(folder, files[0].name), "utf8").replace(/^\uFEFF/, ""));
  const fields = Object.fromEntries(Object.entries(json).map(([key, value]) => [
    key.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""),
    typeof value === "string" ? value.trim() : value,
  ]));
  const { titulo, data, hora, descricao, googlemaps = fields.localizacao } = fields;
  if (typeof titulo !== "string" || !titulo) throw new Error("Falta o título do evento.");
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)
      || !Number.isFinite(Date.parse(data)) || new Date(data).toISOString().slice(0, 10) !== data) {
    throw new Error("Data inválida. Usar aaaa-mm-dd.");
  }
  if (!name.startsWith(data + "-") || !name.slice(11).trim()) {
    throw new Error("A pasta deve chamar-se " + data + "-nome-do-evento.");
  }
  if (typeof hora !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
    throw new Error("Hora inválida. Usar HH:mm.");
  }
  if (descricao != null && typeof descricao !== "string") throw new Error("A descrição deve ser texto.");
  if (googlemaps != null && (typeof googlemaps !== "string" || (googlemaps && !isMapLink(googlemaps)))) {
    throw new Error("Ligação do Google Maps inválida.");
  }
  return { title: titulo, date: data, time: hora, description: descricao, map: googlemaps };
}

export function readEvents(root, warn = console.warn) {
  const events = [];
  for (const dir of readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory() || dir.name.startsWith(".")) continue;
    const folder = join(root, dir.name);
    try {
      events.push(readEvent(folder, dir.name));
    } catch (error) {
      warn(`${folder}: ${error.message}`);
    }
  }
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}
