// How the scene of the landing is painted: flat facets that fade into the
// colours of the page behind them.
import * as THREE from "three";

import { layers, seaStops } from "./layout";

/** How many lights shine on the sea at night. */
export const LIGHTS = 7;

// The colours of the page are mixed as CSS does, without going through light.
const pageColor = /* glsl */ `
  uniform vec3 uSky[2];
  uniform vec3 uSea[4];
  uniform vec4 uWindow; // top, height, start of the sea and end of the page
  uniform float uPixels;
  uniform float uNight;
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
  vec3 faded(vec3 color, float hidden) {
    float far = smoothstep(uFog.x, uFog.y, vFar);
    return mix(color, pageColor(), max(hidden, uFog.z + (1.0 - uFog.z) * far));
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

// How each kind of thing moves, in the space of its model. In "swim" there is
// the moment of its beat, how strong it is, how much it is turning, and how
// much of it can be seen.
const motions = {
  still: "",
  glass: "",
  window: "",
  shy: "",
  // A fish looks to the left. The wave goes from its nose, at -1, to its tail,
  // and every slice of the body turns with it.
  fish: /* glsl */ `
    float along = (transformed.x + 1.0) * 0.5;
    float reach = swim.y * (0.014 + 0.03 * along + 0.17 * along * along);
    float way = swim.x - along * 4.4;
    float turn = along - 0.35;
    float slope = swim.y * (0.015 + 0.17 * along) * sin(way)
      - reach * 2.2 * cos(way) + swim.z * turn;
    transformed.x -= transformed.z * slope;
    transformed.z += reach * sin(way) + swim.z * turn * turn;`,
  // A ray beats its wings from the front to the back, and to their tips.
  ray: /* glsl */ `
    float tip = abs(transformed.z);
    transformed.y += sin(swim.x - tip * 1.9 - transformed.x * 1.3)
      * tip * tip * 0.46 * swim.y;
    transformed.z += sin(swim.x * 0.5 - transformed.x * 1.8) * 0.12
      * max(0.0, transformed.x - 0.4);`,
  // The bell closes and opens, and the arms go behind it.
  jellyfish: /* glsl */ `
    float hang = max(0.0, -transformed.y);
    transformed.xz *= 1.0 - 0.17 * sin(swim.x - hang * 1.8)
      * smoothstep(0.42, 0.0, transformed.y);
    transformed.y += max(0.0, sin(swim.x)) * 0.07 * step(0.0, transformed.y);
    transformed.x += sin(swim.x * 0.5 - hang * 3.1) * hang * 0.16;
    transformed.z += cos(swim.x * 0.4 - hang * 2.7) * hang * 0.16;`,
  gull: /* glsl */ `
    float tip = abs(transformed.z);
    transformed.y += (sin(swim.x - tip * 1.3) * 0.5 + 0.1) * tip * swim.y;`,
  // Hooked by the middle, so its ends are what moves.
  worm: /* glsl */ `
    transformed.x += sin(uTime * 4.6 + transformed.y * 6.0) * 0.09
      * smoothstep(0.05, 0.6, abs(transformed.y));
    transformed.y += sin(uTime * 3.7 + transformed.x * 5.0) * 0.05
      * smoothstep(0.05, 0.6, abs(transformed.x));`,
  kelp: /* glsl */ `
    transformed.x += sin(uTime * 0.8 + transformed.y * 1.3 + phase) * 0.06 * transformed.y;
    transformed.z += cos(uTime * 0.6 + transformed.y + phase) * 0.05 * transformed.y;`,
};
export type Motion = keyof typeof motions;

// What is left of each one in the light of the page.
const paints: Partial<Record<Motion, string>> = {
  // They shine by themselves, some of them only when someone is at home.
  glass: "mix(color, vec3(1.0, 0.89, 0.62), uNight)",
  window: "mix(color, vec3(1.0, 0.82, 0.5), vSwim.z * uNight)",
  jellyfish: "mix(color, vec3(0.98, 0.7, 0.84), vSwim.z * vSwim.w)",
};

// And what changes in its own colours.
const skins: Partial<Record<Motion, string>> = {
  // An octopus takes the ones of the rock, with its lights and its darks.
  shy: /* glsl */ `
    float tone = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb,
      mix(vec3(0.16, 0.13, 0.18), vec3(0.44, 0.36, 0.38), smoothstep(0.02, 0.55, tone)),
      vSwim.z);`,
};

export type Uniforms = Record<string, THREE.IUniform>;

/** Flat facets with the colours of the model, that fade into the page. */
export function facets(
  motion: Motion,
  uniforms: Uniforms,
  options: THREE.MeshLambertMaterialParameters = {},
) {
  const material = new THREE.MeshLambertMaterial({
    vertexColors: true,
    flatShading: true,
    ...options,
  });
  material.customProgramCacheKey = () => motion;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uSwim: { value: ALONE } }, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform float uTime;
        uniform float uEye;
        #if defined(USE_INSTANCING) || ${motion === "window" ? 1 : 0}
          attribute vec4 aSwim;
        #else
          uniform vec4 uSwim;
        #endif
        varying float vFar;
        varying vec4 vSwim;`,
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        #if defined(USE_INSTANCING) || ${motion === "window" ? 1 : 0}
          vec4 swim = aSwim;
        #else
          vec4 swim = uSwim;
        #endif
        vSwim = swim;
        float phase = modelMatrix[3].x * 1.7 + modelMatrix[3].z;
        ${motions[motion]}`,
      )
      .replace("#include <fog_vertex>", "vFar = -mvPosition.z - uEye;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        ${pageColor}
        varying vec4 vSwim;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        ${skins[motion] ?? ""}`,
      )
      .replace(
        "#include <fog_fragment>",
        `vec3 color = faded(gl_FragColor.rgb, (1.0 - vSwim.w) * 0.9);
        gl_FragColor.rgb = ${paints[motion] ?? "color"};`,
      );
  };
  return material;
}
const ALONE = new THREE.Vector4(0, 1, 0, 1);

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
    uniform vec4 uLights[${LIGHTS}]; // where they are, and how strong
    uniform vec3 uShine[${LIGHTS}];
    varying vec3 vAt;
    flat varying vec2 vCorner;

    // Each facet takes the light that it would send to the eye.
    vec3 glints(vec3 n) {
      vec3 look = normalize(vAt - cameraPosition);
      vec3 back = reflect(look, normalize(vec3(n.x * 0.7, n.y, n.z * 1.6)));
      vec3 sum = vec3(0.0);
      for (int i = 0; i < ${LIGHTS}; i++) {
        vec3 to = normalize(uLights[i].xyz - vAt);
        float aside = 1.0 - smoothstep(0.0, 0.055, abs(back.x - to.x));
        float up = 1.0 - smoothstep(0.02, 0.34, abs(back.y - to.y));
        sum += uShine[i] * (aside * up * uLights[i].w);
      }
      return sum;
    }

    void main() {
      vec3 n = normalize(cross(dFdx(vAt), dFdy(vAt)));
      if (n.y < 0.0) n = -n;
      float calm = 1.0 - smoothstep(6.0, 45.0, vFar) * 0.8;
      float slope = (n.z * 2.0 - n.x * 1.5) * calm;
      float shade = 1.0 - smoothstep(0.75, 1.15, length((vCorner - uBoat.xy) / vec2(uBoat.z, 0.95)));
      vec3 color = gl_FrontFacing
        ? mix(uTones[0], uTones[1], clamp(0.44 + slope - shade * 0.4, 0.0, 1.0))
        : mix(uTones[2], uTones[3], clamp(0.3 + slope * 1.3 - shade * 0.5, 0.0, 1.0));
      color = faded(color, 0.0);
      if (gl_FrontFacing && uNight > 0.0) color += glints(n) * uNight;
      gl_FragColor = vec4(color, 1.0);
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

/** The bottom of the sea, whose waves are in the mesh, and the cut of the
 *  ground against the glass, in layers. */
export const sandShader = {
  vertexShader: /* glsl */ `
    uniform float uEye;
    attribute vec2 aFace;
    flat varying vec2 vFace;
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
    uniform vec3 uSoil[${layers.length + 1}];
    uniform vec4 uTorch; // where it is, and how strong
    flat varying vec2 vFace;
    varying vec3 vAt;
    flat varying float vTint;
    void main() {
      #ifdef CUT
        int layer = int(vFace.x + 0.5);
        vec3 color = uSoil[layer];
        if (layer < ${layers.length}) color *= 0.95 + vFace.y * 0.1;
        gl_FragColor = vec4(color, 1.0);
      #else
        vec3 n = normalize(cross(dFdx(vAt), dFdy(vAt)));
        if (n.y < 0.0) n = -n;
        float tone = 0.5 + n.z * 1.1 - n.x * 0.8 + (vTint - 0.5) * 0.14;
        // A light in the water also falls on the sand.
        tone += uTorch.w * 0.9 * (1.0 - smoothstep(0.0, 3.4, distance(vAt, uTorch.xyz)));
        vec3 color = mix(uSand[0], uSand[1], clamp(tone, 0.0, 1.3));
        gl_FragColor = vec4(faded(color, 0.0), 1.0);
      #endif
    }`,
};

/** Light around a lamp, in rings of eight sides, each one weaker. */
export const haloShader = {
  vertexShader: /* glsl */ `
    attribute vec4 aLight; // its colour, and how strong it is
    varying vec4 vLight;
    varying vec2 vAt;
    void main() {
      vLight = aLight;
      vAt = position.xy;
      // Three units further on, along the same sight: it looks the same, but it
      // passes behind whoever is next to the lamp.
      vec4 seen = viewMatrix * instanceMatrix * vec4(position, 1.0);
      seen.xyz *= 1.0 - 3.0 / seen.z;
      gl_Position = projectionMatrix * seen;
    }`,
  fragmentShader: /* glsl */ `
    varying vec4 vLight;
    varying vec2 vAt;
    void main() {
      vec2 at = abs(vAt);
      float ring = max(max(at.x, at.y), (at.x + at.y) * 0.7071);
      if (ring > 1.0) discard;
      float light = 1.0 - floor(ring * 7.0) / 7.0;
      gl_FragColor = vec4(vLight.rgb, light * light * vLight.a);
    }`,
};

/** The beam of the lighthouse. It gets lost far away. */
export const beamShader = {
  vertexShader: /* glsl */ `
    attribute float aFar;
    varying float vFar;
    void main() {
      vFar = aFar;
      gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform float uPower;
    varying float vFar;
    void main() {
      gl_FragColor = vec4(1.0, 0.91, 0.68, uPower * pow(1.0 - vFar, 1.6));
    }`,
};

/** Stars, and the life of the sea that lights up when something moves it. */
export const sparkShader = {
  vertexShader: /* glsl */ `
    uniform float uEye;
    uniform float uSharp; // pixels of a unit against the glass
    attribute vec2 aSpark; // its size and its light
    varying float vLight;
    void main() {
      vLight = aSpark.y;
      vec4 view = viewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * view;
      gl_PointSize = aSpark.x * uSharp * uEye / -view.z;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    varying float vLight;
    void main() {
      vec2 at = abs(gl_PointCoord - 0.5);
      if (at.x + at.y > 0.5) discard;
      gl_FragColor = vec4(uColor, vLight);
    }`,
};
