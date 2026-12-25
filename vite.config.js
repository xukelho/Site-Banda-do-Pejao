import { sectionPaths } from "./src/arquivo/sections.js";
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { extname, join, sep } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readMusicians } from "./scripts/musicians.js";
import { readMedia, readDocuments } from "./scripts/archive.js";
import { readEvents } from "./scripts/events.js";

const base = process.env.GITHUB_ACTIONS ? "/Site-Banda-do-Pejao/" : "/";
const listPath = "musicos/lista.json";
const imageTypes = { jpg: "jpeg", jpeg: "jpeg", png: "png", gif: "gif", avif: "avif", webp: "webp" };

function manifest() {
  const photos = new Map();
  const profiles = readMusicians("musicos").map(({ name, instrument, bio, photo }) => {
    if (!photo) return { name, instrument, bio };
    const path = join("musicos", ...photo);
    const extension = extname(path).slice(1).toLowerCase();
    const hash = createHash("sha256").update(path + statSync(path).mtimeMs).digest("hex").slice(0, 20);
    const fileName = "musicos/fotos/" + hash + "." + extension;
    photos.set(fileName, { path, extension });
    return { name, instrument, bio, photo: base + fileName };
  });
  return { source: JSON.stringify(profiles), photos };
}

function calendar() {
  const fileName = "calendario/lista.json";
  const source = () => JSON.stringify(readEvents("calendario"));
  return {
    name: "calendar",
    configureServer(server) {
      server.middlewares.use(base + fileName, (_, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(source());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName, source: source() });
    },
    writeBundle({ dir }) {
      copyFileSync(join(dir, "index.html"), join(dir, "calendario/index.html"));
    },
  };
}

function musicians() {
  return {
    name: "musicians",
    configureServer(server) {
      let photos = new Map();
      server.middlewares.use(base + listPath, (_, res) => {
        const list = manifest();
        photos = list.photos;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(list.source);
      });
      server.middlewares.use((req, res, next) => {
        const file = photos.get(req.url.slice(base.length));
        if (!file) return next();
        res.setHeader("Content-Type", "image/" + imageTypes[file.extension]);
        res.end(readFileSync(file.path));
      });
    },
    generateBundle() {
      const { source, photos } = manifest();
      for (const [fileName, photo] of photos) {
        this.emitFile({ type: "asset", fileName, source: readFileSync(photo.path) });
      }
      this.emitFile({ type: "asset", fileName: listPath, source });
    },
    writeBundle({ dir }) {
      // Keep the deep link working without an HTML file among the source profiles.
      copyFileSync(join(dir, "index.html"), join(dir, "musicos/index.html"));
    },
  };
}

// Keep growing collections out of the initial JS and only publish referenced files.
function archive(root, read) {
  const fileName = root + "/lista.json";
  function catalog(emit) {
    return JSON.stringify(read(root, path => {
      const parts = path.split(sep);
      if (emit) emit({ type: "asset", fileName: parts.join("/"), source: readFileSync(path) });
      return base + parts.map(encodeURIComponent).join("/");
    }));
  }
  return {
    name: "archive-" + root,
    configureServer(server) {
      server.middlewares.use(base + fileName, (_, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(catalog());
      });
    },
    generateBundle() {
      const source = catalog(asset => this.emitFile(asset));
      this.emitFile({ type: "asset", fileName, source });
    },
  };
}

function sectionPages() {
  return {
    name: "section-pages",
    writeBundle({ dir }) {
      for (const route of ["historia/album", "historia/carris", ...Object.values(sectionPaths)]) {
        const path = join(dir, route);
        mkdirSync(path, { recursive: true });
        copyFileSync(join(dir, "index.html"), join(path, "index.html"));
      }
    },
  };
}

export default defineConfig({ plugins: [
  react(), musicians(), calendar(), sectionPages(),
  archive("multimedia", readMedia), archive("documentos", readDocuments),
], base });
