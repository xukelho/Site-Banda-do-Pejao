import { TextureLoader } from "three";

// These local images are also used in CSS and <img>. Match the browser's
// request mode so the 3D scene and the interface can share the same response.
export class LocalTextureLoader extends TextureLoader {
  constructor(manager) {
    super(manager);
    this.setCrossOrigin(undefined);
  }
}
