import { Color } from "three";

// Apply the same deposit to the colour, exposed metal and specular response.
// Use the model UVs so the wear stays put in both the gallery and the viewer.
export function weather(material, mask, {amount, oxide, scale = 1, offset = 0}) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      grime: {value:mask},
      loadAmount: {value:amount},
      deposit: {value:new Color(oxide)},
      dirtScale: {value:scale},
      dirtOffset: {value:offset}
    });
    shader.fragmentShader = `
      uniform sampler2D grime;
      uniform float loadAmount, dirtScale, dirtOffset;
      uniform vec3 deposit;
    ` + shader.fragmentShader.replace("#include <metalnessmap_fragment>", `
      #include <metalnessmap_fragment>
      vec2 dirtUv = vMapUv * dirtScale + vec2(dirtOffset, 0.3);
      float smear = 1.0 - texture2D(grime, dirtUv).r;
      float fleck = 1.0 - texture2D(grime, dirtUv.yx * 2.67).r;
      float dirt = clamp((smear * 0.83 + fleck * 0.39) * loadAmount, 0.0, 1.0);
      float tarnish = smoothstep(0.35, 0.92, smear) * fleck * loadAmount;
      diffuseColor.rgb = mix(diffuseColor.rgb, deposit, tarnish * 0.84);
      diffuseColor.rgb *= 1.0 - dirt * 0.92;
      metalnessFactor *= 1.0 - dirt * 0.94;
      roughnessFactor = mix(roughnessFactor, 0.95, dirt);
    `);
  };
  return material;
}
