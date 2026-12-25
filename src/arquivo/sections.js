// The six displays occupy the three bays on either side of the entrance.
// Related sections share a camera position so changing tabs doesn't restart a trip.
export const displays = {
  telephone: { side: 1, z: 10.025, y: 1.53, height: 1.40, width: 1.99 },
  cabinet: { side: -1, z: 5.125, y: 1.25, height: 2.23, width: 2.08 },
  cart: { side: -1, z: 10.025, y: .86, height: 1.95, width: 2.34 },
  press: { side: -1, z: 7.575, y: 1.73, height: 1.97, width: 1.84 },
  projector: { side: 1, z: 7.575, y: 1.62, height: 1.98, width: 2.14 },
  stand: { side: 1, z: 5.125, y: 1.66, height: 1.92, width: 1.91 },
};

export const sections = {
  associacao: { title: "Associação", display: "cabinet" },
  documentos: { title: "Documentos", display: "cabinet" },
  escola: { title: "Escola de Música", display: "stand" },
  juvenil: { title: "Banda Juvenil", display: "stand", path: "banda-juvenil" },
  coro: { title: "Coro", display: "stand" },
  minas: { title: "As Minas", display: "cart" },
  jornal: { title: "O Pejão", display: "press", path: "o-pejao" },
  multimedia: { title: "Multimédia", display: "projector" },
  contactos: { title: "Contactos", display: "telephone" },
};

export const sectionPaths = Object.fromEntries(
  Object.entries(sections).map(([id, item]) => [id, (item.path || id) + "/"])
);
