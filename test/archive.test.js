import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { PerspectiveCamera, Vector3 } from "three";
import { displays, sections, sectionPaths } from "../src/arquivo/sections.js";
import { frameDisplay } from "../src/mine/cameraMotion.js";
import { frames } from "../src/mine/geometry.js";
import { readMedia, readDocuments } from "../scripts/archive.js";

test("cada secção tem um endereço único e uma posição na entrada da mina", () => {
  assert.equal(new Set(Object.values(sectionPaths)).size,Object.keys(sections).length);
  for (const { display } of Object.values(sections)) {
    const stop=displays[display];
    assert.ok(stop && frames.every(z=>Math.abs(stop.z-z)>1.1));
    for (const [width,height] of [[1440,900],[320,680],[820,390]]) {
      const cam=new PerspectiveCamera(48,width/height);
      const target=new Vector3();
      const w=width>900 ? width*.52 : width;
      const h=width>900 ? height-80 : height*.33;
      cam.zoom=frameDisplay(stop,w,h,cam.position,target,48)*h/height;
      cam.setViewOffset(width,height,(width-w)/2,(height-h)/2-80,width,height);
      cam.lookAt(target);
      cam.updateMatrixWorld();
      const center=target.project(cam);
      assert.ok(Math.abs((center.x+1)*width/2-w/2)<.01);
      assert.ok(Math.abs((1-center.y)*height/2-80-h/2)<.01);
    }
  }
});

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "arquivo-"));
  t.after(() => rmSync(root, { recursive:true, force:true }));
  function add(name, fields, files = []) {
    const folder = join(root, name);
    mkdirSync(folder, { recursive:true });
    writeFileSync(join(folder,"dados.json"), JSON.stringify(fields));
    for (const file of files) writeFileSync(join(folder,file), "");
    return folder;
  }
  return { root, add };
}

test("o arquivo da banda é válido e os ficheiros referenciados existem", () => {
  const { albums, posters } = readMedia("multimedia", undefined, assert.fail);
  const documents = readDocuments("documentos", undefined, assert.fail);
  for (const doc of documents) {
    if (doc.href) assert.equal(readFileSync(doc.href).toString("ascii",0,4), "%PDF");
  }
  const images = albums.flatMap(album => album.items).concat(posters);
  for (const item of images) assert.ok(readFileSync(item.src).length > 0, item.src);
});

test("lê álbuns, legendas e novas imagens sem editar uma lista", t => {
  const { root, add } = fixture(t);
  add("fotografias", { Titulo:"Exemplo" });
  add("fotografias/2018-ensaio", { Titulo:"Ensaio" }, ["a.webp"]);
  const folder = add("fotografias/2028-concerto", {
    Título:"Concerto", Descrição:"Pedorido", Legendas:{ "Foto 10.JPG":"Final" },
  }, ["Foto 10.JPG","Foto 2.png","notas.txt",".oculta.jpg"]);
  add("fotografias/2030-arquivo", { Titulo:"Arquivo", Ordem:1 }, ["a.jpeg"]);
  const { albums } = readMedia(root);
  assert.deepEqual(albums.map(a => a.title), ["Concerto","Ensaio","Arquivo"]);
  assert.deepEqual(albums[0].items.map(i => i.title), ["Pedorido","Final"]);
  writeFileSync(join(folder, "Foto 3.avif"), "");
  assert.deepEqual(readMedia(root).albums[0].items.map(i => basename(i.src)),
    ["Foto 2.png","Foto 3.avif","Foto 10.JPG"]);
});

test("ignora fichas inválidas e preserva os cartazes e vídeos válidos", t => {
  const { root, add } = fixture(t);
  assert.deepEqual(readMedia(root), { albums:[], posters:[], videos:[] });
  add("cartazes/concerto", { Titulo:"Concerto" }, ["cartaz.jpeg"]);
  add("cartazes/duplo", { Titulo:"Duplo" }, ["a.png","b.png"]);
  add("fotografias/vazio", { Titulo:"Vazio" });
  add("fotografias/sem-titulo", {}, ["foto.jpg"]);
  add("videos/filme", { Titulo:"Filme", YouTube:"https://youtu.be/lPwE3FTV2eI?t=3" });
  add("videos/externo", { Titulo:"Outro", YouTube:"https://outro.pt/watch?v=lPwE3FTV2eI" });
  const errors = [];
  const { posters, videos } = readMedia(root, undefined, e => errors.push(e));
  assert.equal(errors.length,4);
  assert.equal(posters[0].title,"Concerto");
  assert.deepEqual(videos,[{ title:"Filme", id:"lPwE3FTV2eI" }]);
});

test("aceita documentos com texto, PDF ou ambos e identifica falhas por pasta", t => {
  const { root, add } = fixture(t);
  add(".", { Titulo:"Ignorar o exemplo" });
  add("2020-aviso", { Titulo:"Aviso", Texto:"Assembleia", Secção:"Atas" });
  add("2021-edital", { Titulo:"Edital", Detalhe:"1 página" }, ["a.PDF"]);
  add("2022-ata", { Titulo:"Ata", Texto:"Resumo" }, ["b.pdf"]);
  add("sem-conteudo", { Titulo:"Sem conteúdo" });
  add("varios", { Titulo:"Vários" }, ["a.pdf","b.pdf"]);
  const invalid = add("invalido", {});
  writeFileSync(join(invalid,"dados.json"), "{");
  const errors = [];
  const docs = readDocuments(root, undefined, e => errors.push(e));
  assert.equal(errors.length,3);
  assert.deepEqual(docs.map(doc=>doc.title),["Ata","Edital","Aviso"]);
  assert.equal(docs[0].body,"Resumo");
  assert.equal(basename(docs[0].href),"b.pdf");
  assert.equal(docs[1].detail,"1 página");
  assert.equal(docs[2].section,"Atas");
  assert.equal(docs[2].href,undefined);
});
