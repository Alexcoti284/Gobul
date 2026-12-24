// How the scene of the landing is painted: flat facets that fade into the
// colours of the page behind them.
import * as THREE from "three";

import { seaStops } from "./layout";

// The colours of the page are mixed as CSS does, without going through light.

const pageColor = /* glsl */ `
  uniform vec3 uSky[2];
  uniform vec3 uSea[4];
  uniform vec4 uWindow; // top, height, start of the sea and end of the page
  uniform float uPixels;
  uniform vec3 uFog; // start, end, and how much there is always
  varying float vFar;

  vec3 pageColor() {
    float y = uWindow.x + (1.0 - gl_FragCoord.y / uPixels) * uWindow.y;
    if (y < uWindow.z) return mix(uSky[0], uSky[1], y / uWindow.z);
    float t = min(1.0, (y - uWindow.z) / (uWindow.w - uWindow.z));
    ${[0, 1, 2]
      .map(
        (i) => /* glsl */ `if (t <= ${seaStops[i + 1].toFixed(2)})
          return mix(uSea[${i}], uSea[${i + 1}],
            (t - ${seaStops[i].toFixed(2)}) / ${(seaStops[i + 1] - seaStops[i]).toFixed(2)});`,
      )
      .join("\n")}
    return uSea[3];
  }
  vec3 faded(vec3 color) {
    float far = smoothstep(uFog.x, uFog.y, vFar);
    return mix(color, pageColor(), uFog.z + (1.0 - uFog.z) * far);
  }
`;

const swell = /* glsl */ `
  uniform float uTime;
  uniform float uEye;
  attribute vec2 aOwn;

  float swell(vec2 at) {
    return sin(at.x * 1.1 + at.y * 0.5 + uTime * 0.8) * 0.035
      + sin(at.y * 1.7 - at.x * 0.3 - uTime) * 0.035
      + sin(uTime * (0.6 + aOwn.y * 0.7) + aOwn.x) * 0.05;
  }
`;
/** The part of the waves that lifts a boat. */
export const swellAt = (x: number, z: number, t: number) =>
  Math.sin(x * 1.1 + z * 0.5 + t * 0.8) * 0.035 +
  Math.sin(z * 1.7 - x * 0.3 - t) * 0.035;

// How each kind of thing moves, in the space of its model.
const motions = {
  still: "",
  lamp: "",
  // A fish looks to the left, and its tail is what moves.
  fish: /* glsl */ `
    transformed.z += sin(transformed.x * 2.3 - uTime * 5.0 + phase) * 0.1
      * smoothstep(-0.8, 1.0, transformed.x);`,
  kelp: /* glsl */ `
    transformed.x += sin(uTime * 0.8 + transformed.y * 1.3 + phase) * 0.06 * transformed.y;
    transformed.z += cos(uTime * 0.6 + transformed.y + phase) * 0.05 * transformed.y;`,
};

type Uniforms = Record<string, THREE.IUniform>;

/** Flat facets with the colours of the model, that fade into the page. */
export function facets(
  motion: keyof typeof motions,
  shared: Uniforms,
  options: THREE.MeshLambertMaterialParameters = {},
) {
  const material = new THREE.MeshLambertMaterial({
    vertexColors: true,
    flatShading: true,
    ...options,
  });
  material.customProgramCacheKey = () => motion;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform float uTime;
        uniform float uEye;
        varying float vFar;`,
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        vec4 origin = modelMatrix[3];
        #ifdef USE_INSTANCING
          origin += instanceMatrix[3];
        #endif
        float phase = origin.x * 1.7 + origin.z;
        ${motions[motion]}`,
      )
      .replace("#include <fog_vertex>", "vFar = -mvPosition.z - uEye;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        ${pageColor}
        uniform float uNight;`,
      )
      .replace(
        "#include <fog_fragment>",
        motion === "lamp"
          ? "gl_FragColor.rgb = mix(faded(gl_FragColor.rgb), vec3(1.0, 0.89, 0.62), uNight);"
          : "gl_FragColor.rgb = faded(gl_FragColor.rgb);",
      );
  };
  return material;
}

/** The surface, seen from above and from below. */
export const seaShader = {
  vertexShader: /* glsl */ `
    ${swell}
    varying vec3 vAt;
    flat varying vec2 vCorner;
    varying float vFar;
    void main() {
      vAt = position;
      vAt.y = swell(position.xz);
      vCorner = position.xz;
      vec4 view = viewMatrix * vec4(vAt, 1.0);
      vFar = -view.z - uEye;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: /* glsl */ `
    ${pageColor}
    uniform vec3 uTones[5]; // dark, light, dark and light below, and the edge
    uniform vec3 uBoat;
    varying vec3 vAt;
    flat varying vec2 vCorner;
    void main() {
      vec3 n = normalize(cross(dFdx(vAt), dFdy(vAt)));
      if (n.y < 0.0) n = -n;
      float calm = 1.0 - smoothstep(6.0, 45.0, vFar) * 0.8;
      float slope = (n.z * 2.0 - n.x * 1.5) * calm;
      float shade = 1.0 - smoothstep(0.75, 1.15, length((vCorner - uBoat.xy) / vec2(uBoat.z, 0.95)));
      vec3 color = gl_FrontFacing
        ? mix(uTones[0], uTones[1], clamp(0.44 + slope - shade * 0.4, 0.0, 1.0))
        : mix(uTones[2], uTones[3], clamp(0.3 + slope * 1.3 - shade * 0.5, 0.0, 1.0));
      gl_FragColor = vec4(faded(color), 1.0);
    }`,
};

/** The edge of the water against the glass, in shards that vanish. */
export const edgeShader = {
  vertexShader: /* glsl */ `
    ${swell}
    attribute vec2 aFace; // its row and its tint
    varying vec2 vFace;
    varying float vFar;
    void main() {
      vec3 at = position;
      if (position.y == 0.0) at.y = swell(position.xz);
      vFace = aFace;
      vFar = 0.0;
      gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    ${pageColor}
    uniform vec3 uTones[5];
    varying vec2 vFace;
    void main() {
      vec3 color = mix(uTones[4], uSea[0], 0.35 + vFace.x * 0.2 + vFace.y * 0.45);
      gl_FragColor = vec4(color, vFace.x < 0.5 ? 1.0 : 0.62 - vFace.x * 0.18 - vFace.y * 0.2);
    }`,
};

/** The bottom of the sea. Its waves are in the mesh. */
export const sandShader = {
  vertexShader: /* glsl */ `
    uniform float uEye;
    attribute vec2 aFace;
    varying vec2 vFace;
    varying vec3 vAt;
    flat varying float vTint;
    varying float vFar;
    void main() {
      vAt = position;
      vFace = aFace;
      vTint = fract(sin(position.x * 41.3 + position.z * 17.7) * 437.5);
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      vFar = -view.z - uEye;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: /* glsl */ `
    ${pageColor}
    uniform vec3 uSand[2];
    varying vec2 vFace;
    varying vec3 vAt;
    flat varying float vTint;
    void main() {
      vec3 n = normalize(cross(dFdx(vAt), dFdy(vAt)));
      if (n.y < 0.0) n = -n;
      // The cut of the ground gets darker with each row.
      float tone = n.y < 0.2
        ? 0.4 - vFace.x * 0.14 + vFace.y * 0.24
        : 0.5 + n.z * 1.1 - n.x * 0.8 + (vTint - 0.5) * 0.14;
      vec3 color = mix(uSand[0], uSand[1], clamp(tone, 0.0, 1.0));
      gl_FragColor = vec4(faded(color), 1.0);
    }`,
};
