/* Storybook Comic-Book 3D Visual Engine for "Feza ve Bilbo'nun Uzay Macerasi"
 * Inspired by feza-meyve & feza-dinozor: vibrant 3-step cel shading, warm-purple
 * shadows, dark-purple #2b1540 ink outlines, expressive cute eyes, and 3D star props.
 * Attaches to window.MARS.toon (zero ES module imports, works over file://). */
(function (M) {
  'use strict';
  if (!M) return;
  const T = window.THREE;
  if (!T) return;

  const INK = 0x2b1540;
  const INK_COLOR = new T.Color(INK);
  const RAINBOW = ['#ff5272', '#ff9f43', '#ffe24d', '#5ee077', '#42e0dc', '#5294ff', '#b56eff'];

  const PALETTES = {
    mars: {
      name: 'mars',
      skyTop: '#4854ad',
      skyMid: '#915ca6',
      skyHorizon: '#ffa474',
      fog: '#efa98c',
      sunColor: '#ffe8ba',
      ambientSky: '#d4e2ff',
      ambientGround: '#d87d5c',
      shadowTint: [0.68, 0.49, 0.70],
      shadowAdd: [0.036, 0.016, 0.062],
      rimColor: '#ffd4a3',
      accent: '#ff6f4e',
      rainbowColors: RAINBOW
    },
    saturn: {
      name: 'saturn',
      skyTop: '#3c348c',
      skyMid: '#7d52ab',
      skyHorizon: '#f7a2c6',
      fog: '#cba3d6',
      sunColor: '#ffebbf',
      ambientSky: '#e8dcff',
      ambientGround: '#8267ad',
      shadowTint: [0.54, 0.42, 0.68],
      shadowAdd: [0.018, 0.008, 0.064],
      rimColor: '#9af4ff',
      accent: '#ff8fc4',
      rainbowColors: RAINBOW
    },
    neptune: {
      name: 'neptune',
      skyTop: '#2466c4',
      skyMid: '#3aa4de',
      skyHorizon: '#94f2ec',
      fog: '#92ddf5',
      sunColor: '#fff2cc',
      ambientSky: '#dcf6ff',
      ambientGround: '#7689d4',
      shadowTint: [0.52, 0.46, 0.70],
      shadowAdd: [0.012, 0.014, 0.068],
      rimColor: '#96fff6',
      accent: '#3be6d2',
      rainbowColors: RAINBOW
    },
    jupiter: {
      name: 'jupiter',
      skyTop: '#323687',
      skyMid: '#784e9c',
      skyHorizon: '#ffb074',
      fog: '#c995b0',
      sunColor: '#ffe9b8',
      ambientSky: '#eae2ff',
      ambientGround: '#a66d70',
      shadowTint: [0.56, 0.43, 0.67],
      shadowAdd: [0.018, 0.008, 0.058],
      rimColor: '#9ef2f8',
      accent: '#ff9d47',
      rainbowColors: RAINBOW
    },
    venus: {
      name: 'venus',
      skyTop: '#803d94',
      skyMid: '#eb7d72',
      skyHorizon: '#ffda7d',
      fog: '#f7c188',
      sunColor: '#fff2b8',
      ambientSky: '#fff0cc',
      ambientGround: '#bf7080',
      shadowTint: [0.70, 0.50, 0.68],
      shadowAdd: [0.042, 0.020, 0.058],
      rimColor: '#ffea9c',
      accent: '#ffb938',
      rainbowColors: RAINBOW
    }
  };

  // Shared live uniforms updated whenever a planet palette is applied or viewport resizes.
  const shared = {
    uToonShadow: { value: new T.Color(0.56, 0.43, 0.66) },
    uToonShadowAdd: { value: new T.Color(0.018, 0.008, 0.058) },
    uToonRim: { value: new T.Color('#ffd4a3') },
    uToonScreenH: { value: Math.max(480, window.innerHeight || 768) }
  };

  function updateScreenMetric() {
    shared.uToonScreenH.value = Math.max(480, window.innerHeight || 768);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateScreenMetric, { passive: true });
  }

  function getPalette(planetId) {
    return PALETTES[planetId || M.planet] || PALETTES.mars;
  }

  function applyPaletteUniforms(planetId) {
    const p = getPalette(planetId);
    shared.uToonShadow.value.setRGB(p.shadowTint[0], p.shadowTint[1], p.shadowTint[2]);
    shared.uToonShadowAdd.value.setRGB(p.shadowAdd[0], p.shadowAdd[1], p.shadowAdd[2]);
    shared.uToonRim.value.set(p.rimColor);
    return p;
  }

  // Initialize shared uniforms to the active planet immediately if known.
  applyPaletteUniforms(M.planet || 'mars');

  const NOOP = function () {};

  // ---- 3-Step Cel Shading Material Upgrade -------------------------------------
  const TOON_PARS = `
uniform vec3 uToonShadow;
uniform vec3 uToonShadowAdd;
uniform vec3 uToonRim;
uniform vec3 uToonLift;
uniform float uToonSat;
uniform float uToonSpec;
uniform float uToonRimAmt;
uniform float uToonSoft;
uniform float uToonMix;
uniform float uToonCloud;
vec3 marsToonSat(vec3 c, float k) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return max(mix(vec3(l), c, k), 0.0);
}
`;

  const TOON_FRAG = `
{
  vec3 toonBase = marsToonSat(diffuseColor.rgb, uToonSat);
  vec3 toonN = normalize(mix(nonPerturbedNormal, geometryNormal, 0.35));
  vec3 toonV = normalize(geometryViewDir);
  #if NUM_DIR_LIGHTS > 0
    vec3 toonL = normalize(directionalLights[0].direction);
  #else
    vec3 toonL = normalize(vec3(-0.4834, 0.6961, 0.5317));
  #endif
  float toonD = dot(toonN, toonL);

  // Preserve real-time cast shadows from Three.js directional light while keeping shadows bright & purple-tinted.
  // Fluffy clouds skip harsh cast-shadow blobs so they always stay creamy & luminous!
  float toonShadow = 1.0;
  #if NUM_DIR_LIGHTS > 0
    if (toonD > 0.08 && uToonCloud < 0.5) {
      float dirLum = dot(reflectedLight.directDiffuse, vec3(0.30, 0.59, 0.11));
      float baseLum = max(dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11)), 0.045);
      toonShadow = smoothstep(0.02, 0.18, dirLum / (baseLum * max(toonD, 0.14)));
    }
  #endif

  float sft = uToonSoft;
  float b1 = smoothstep(-0.24 - sft, -0.24 + sft, toonD) * mix(0.42, 1.0, toonShadow);
  float b2 = smoothstep(0.20 - sft, 0.20 + sft, toonD) * toonShadow;
  float b3 = smoothstep(0.68 - sft, 0.80 + sft, toonD) * toonShadow;

  vec3 toonGol = marsToonSat(toonBase, 1.12) * uToonShadow + uToonShadowAdd * (0.68 + 0.32 * toonBase.b) + uToonLift;
  // Fluffy white/pastel clouds get a soft dreamy sky-lavender underside instead of dark shadows.
  if (uToonCloud > 0.5) {
    toonGol = mix(toonGol, toonBase * vec3(0.88, 0.87, 0.98) + vec3(0.05, 0.04, 0.08), uToonCloud);
  }
  vec3 toonOrt = mix(toonGol, toonBase * vec3(0.96, 0.91, 0.97) + vec3(0.008, 0.004, 0.015) + uToonLift * 0.55, 0.78);
  vec3 toonLit = toonBase * 1.11 + vec3(0.026, 0.022, 0.010) + uToonLift * 0.35;

  vec3 toonCol = mix(mix(toonGol, toonOrt, b1), toonLit, b2);
  toonCol = mix(toonCol, min(toonBase * 1.24 + vec3(0.060, 0.050, 0.024), vec3(1.18)), b3 * 0.52);

  // Crisp glossy comic specular highlight + softer sheen.
  vec3 toonH = normalize(toonL + toonV);
  float toonNH = max(dot(geometryNormal, toonH), 0.0);
  float toonRough = 0.52;
  #ifdef STANDARD
    toonRough = material.roughness;
  #endif
  float toonGloss = clamp((1.0 - toonRough * 0.88) * uToonSpec, 0.0, 1.5);
  float spHard = smoothstep(0.92 - toonGloss * 0.04, 0.965 - toonGloss * 0.03, toonNH) * toonGloss * b2;
  float spSoft = smoothstep(0.76, 0.96, toonNH) * toonGloss * 0.26 * b2;
  toonCol += mix(toonBase * 0.45 + 0.55, vec3(1.0), 0.72) * (spHard * 0.68 + spSoft);

  // Joyful sky-tinted rim highlight along silhouette edges.
  float toonFr = 1.0 - max(dot(toonN, toonV), 0.0);
  float toonRim = smoothstep(0.50, 0.84, toonFr) * uToonRimAmt * (0.45 + 0.55 * max(toonN.y, 0.0));
  toonCol += uToonRim * toonRim * (0.34 + 0.66 * toonBase);

  // Keep local point/emissive illumination alive while switching diffuse shading to storybook cel bands.
  vec3 extraLight = max(outgoingLight - totalEmissiveRadiance - toonCol * 1.18, vec3(0.0)) * 0.45;
  outgoingLight = mix(outgoingLight, toonCol + extraLight + totalEmissiveRadiance, uToonMix);
}
#include <opaque_fragment>
`;

  function isLitMaterial(mat) {
    return !!(
      mat &&
      (mat.isMeshStandardMaterial ||
        mat.isMeshPhysicalMaterial ||
        mat.isMeshLambertMaterial ||
        mat.isMeshPhongMaterial ||
        mat.isMeshToonMaterial)
    );
  }

  function isGlassOrSpecial(mat) {
    if (!mat) return true;
    if (mat.userData && (mat.userData.noToon || mat.userData.isOutline)) return true;
    if (mat.isShaderMaterial || mat.isMeshBasicMaterial || mat.isPointsMaterial || mat.isSpriteMaterial || mat.isLineBasicMaterial) return true;
    if (mat.transmission && mat.transmission > 0.05) return true;
    if (mat.transparent && mat.opacity < 0.88 && !(mat.userData && mat.userData.softEdge)) return true;
    if (mat.blending === T.AdditiveBlending) return true;
    return false;
  }

  function upgradeMaterial(mat, opts) {
    if (!mat) return mat;
    if (Array.isArray(mat)) {
      for (let i = 0; i < mat.length; i++) upgradeMaterial(mat[i], opts);
      return mat;
    }
    if (!isLitMaterial(mat) || isGlassOrSpecial(mat)) return mat;
    if (mat.userData && mat.userData.toonUpgraded) return mat;

    opts = opts || {};
    mat.userData = mat.userData || {};
    mat.userData.toonUpgraded = true;

    const sat = opts.saturation !== undefined ? opts.saturation : 1.22;
    const spec = opts.spec !== undefined ? opts.spec : 0.65;
    const rim = opts.rim !== undefined ? opts.rim : 0.34;
    const soft = opts.soft !== undefined ? opts.soft : 0.065;
    const mixAmt = opts.mix !== undefined ? opts.mix : 0.88;
    const cloudAmt = opts.cloud !== undefined ? opts.cloud : 0.0;
    const liftArr = Array.isArray(opts.lift) ? opts.lift : [0, 0, 0];

    const uLocal = {
      uToonSat: { value: sat },
      uToonSpec: { value: spec },
      uToonRimAmt: { value: rim },
      uToonSoft: { value: soft },
      uToonMix: { value: mixAmt },
      uToonCloud: { value: cloudAmt },
      uToonLift: { value: new T.Color(liftArr[0], liftArr[1], liftArr[2]) }
    };
    mat.userData.toonUniforms = uLocal;

    // Gentle roughness floor so metallic surfaces without an envMap still look vibrant & comic-shiny.
    if (mat.isMeshStandardMaterial && mat.metalness > 0.45) {
      mat.metalness = Math.min(mat.metalness, 0.38);
      mat.roughness = Math.max(0.24, Math.min(mat.roughness, 0.55));
    }

    const prevCompile = mat.onBeforeCompile;
    const prevKey = mat.customProgramCacheKey;

    mat.onBeforeCompile = function (shader, renderer) {
      if (typeof prevCompile === 'function') prevCompile.call(this, shader, renderer);
      shader.uniforms.uToonShadow = shared.uToonShadow;
      shader.uniforms.uToonShadowAdd = shared.uToonShadowAdd;
      shader.uniforms.uToonRim = shared.uToonRim;
      shader.uniforms.uToonSat = uLocal.uToonSat;
      shader.uniforms.uToonSpec = uLocal.uToonSpec;
      shader.uniforms.uToonRimAmt = uLocal.uToonRimAmt;
      shader.uniforms.uToonSoft = uLocal.uToonSoft;
      shader.uniforms.uToonMix = uLocal.uToonMix;
      shader.uniforms.uToonCloud = uLocal.uToonCloud;
      shader.uniforms.uToonLift = uLocal.uToonLift;

      if (shader.fragmentShader.indexOf('uToonShadow') === -1) {
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\n' + TOON_PARS)
          .replace('#include <opaque_fragment>', TOON_FRAG);
      }
    };

    const tag = 'marsToon4|' + soft.toFixed(3) + '|' + (cloudAmt > 0.5 ? 'c' : 's');
    mat.customProgramCacheKey = function () {
      const base = typeof prevKey === 'function' ? prevKey.call(this) : '';
      return base ? base + '|' + tag : tag;
    };
    mat.needsUpdate = true;
    return mat;
  }

  function makeMat(colorHex, opts) {
    opts = opts || {};
    const params = {
      color: colorHex !== undefined ? colorHex : 0xffffff,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.46,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.05,
      side: opts.side !== undefined ? opts.side : T.FrontSide,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1,
      vertexColors: !!opts.vertexColors,
      flatShading: !!opts.flatShading
    };
    if (opts.map) params.map = opts.map;
    if (opts.emissive !== undefined) params.emissive = new T.Color(opts.emissive);
    if (opts.emissiveIntensity !== undefined) params.emissiveIntensity = opts.emissiveIntensity;
    if (opts.depthWrite !== undefined) params.depthWrite = opts.depthWrite;
    if (opts.fog !== undefined) params.fog = opts.fog;
    const mat = new T.MeshStandardMaterial(params);
    return upgradeMaterial(mat, {
      saturation: opts.saturation !== undefined ? opts.saturation : 1.24,
      spec: opts.spec !== undefined ? opts.spec : 0.72,
      rim: opts.rim !== undefined ? opts.rim : 0.38,
      soft: opts.soft !== undefined ? opts.soft : 0.055,
      mix: opts.mix !== undefined ? opts.mix : 0.92
    });
  }

  // ---- Smooth Averaged Normals (dn) & View-Consistent Comic Ink Outlines --------
  function computeSmoothNormals(g) {
    if (!g || !g.attributes || !g.attributes.position) return g;
    if (g.attributes.dn) return g;

    const p = g.attributes.position;
    const n = p.count;
    const I = g.index ? g.index.array : null;
    const ni = I ? I.length : n;
    const X = new Float32Array(n * 3);
    const kim = new Int32Array(n);
    const map = new Map();

    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) {
      const x = (X[i * 3] = p.getX(i));
      const y = (X[i * 3 + 1] = p.getY(i));
      const z = (X[i * 3 + 2] = p.getZ(i));
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (z < z0) z0 = z; if (z > z1) z1 = z;
    }

    const span = Math.max(1e-5, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const radius = Math.max(1e-5, Math.max(x1 - x0, y1 - y0, z1 - z0) * 0.5);
    const q = 4096 / span;
    let nk = 0;
    for (let i = 0; i < n; i++) {
      const kx = Math.round((X[i * 3] - x0) * q);
      const ky = Math.round((X[i * 3 + 1] - y0) * q);
      const kz = Math.round((X[i * 3 + 2] - z0) * q);
      const key = (kx * 16384 + ky) * 16384 + kz;
      let id = map.get(key);
      if (id === undefined) { id = nk++; map.set(key, id); }
      kim[i] = id;
    }

    const N = new Float32Array(nk * 3);
    const P = new Float32Array(nk * 3);
    for (let i = 0; i < n; i++) {
      const k = kim[i] * 3;
      P[k] = X[i * 3]; P[k + 1] = X[i * 3 + 1]; P[k + 2] = X[i * 3 + 2];
    }

    const tri = [0, 0, 0];
    for (let i = 0; i + 2 < ni; i += 3) {
      tri[0] = kim[I ? I[i] : i] * 3;
      tri[1] = kim[I ? I[i + 1] : i + 1] * 3;
      tri[2] = kim[I ? I[i + 2] : i + 2] * 3;
      if (tri[0] === tri[1] || tri[1] === tri[2] || tri[2] === tri[0]) continue;
      const ax = P[tri[1]] - P[tri[0]], ay = P[tri[1] + 1] - P[tri[0] + 1], az = P[tri[1] + 2] - P[tri[0] + 2];
      const bx = P[tri[2]] - P[tri[0]], by = P[tri[2] + 1] - P[tri[0] + 1], bz = P[tri[2] + 2] - P[tri[0] + 2];
      let cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
      const cl = Math.hypot(cx, cy, cz);
      if (cl < 1e-12) continue;
      cx /= cl; cy /= cl; cz /= cl;

      for (let j = 0; j < 3; j++) {
        const a = tri[j], b = tri[(j + 1) % 3], c = tri[(j + 2) % 3];
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
        const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        const ul = Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz) || 1;
        const w = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy + uz * vz) / ul)));
        N[a] += cx * w; N[a + 1] += cy * w; N[a + 2] += cz * w;
      }
    }

    for (let k = 0; k < nk; k++) {
      const i3 = k * 3;
      const l = Math.hypot(N[i3], N[i3 + 1], N[i3 + 2]) || 1;
      N[i3] /= l; N[i3 + 1] /= l; N[i3 + 2] /= l;
    }

    // Concavity damping keeps inner crevices (mouths, eye sockets, recesses) crisp without bleeding ink.
    const S = new Float32Array(nk);
    const W = new Float32Array(nk);
    const edgeCheck = (a, b) => {
      const A = a * 3, B = b * 3;
      const dx = P[B] - P[A], dy = P[B + 1] - P[A + 1], dz = P[B + 2] - P[A + 2];
      const d2 = Math.max(1e-10, dx * dx + dy * dy + dz * dz);
      const qVal = (2 * radius) / d2;
      S[a] += Math.max(-8, Math.min(8, (N[A] * dx + N[A + 1] * dy + N[A + 2] * dz) * qVal));
      W[a]++;
    };
    for (let i = 0; i + 2 < ni; i += 3) {
      const a = kim[I ? I[i] : i], b = kim[I ? I[i + 1] : i + 1], c = kim[I ? I[i + 2] : i + 2];
      if (a === b || b === c || c === a) continue;
      edgeCheck(a, b); edgeCheck(b, a);
      edgeCheck(b, c); edgeCheck(c, b);
      edgeCheck(c, a); edgeCheck(a, c);
    }

    const D = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const k = kim[i];
      const h = W[k] ? S[k] / W[k] : 0;
      const t = Math.max(0, Math.min(1, (h - 1.6) / 3.4));
      const smoothT = t * t * (3 - 2 * t);
      const scale = radius * (1 - 0.82 * smoothT);
      D[i * 3] = N[k * 3] * scale;
      D[i * 3 + 1] = N[k * 3 + 1] * scale;
      D[i * 3 + 2] = N[k * 3 + 2] * scale;
    }
    g.setAttribute('dn', new T.BufferAttribute(D, 3));
    return g;
  }

  const outlineMatPool = new Map();

  function getOutlineMaterial(thickness, colorHex) {
    const tVal = Math.max(0.004, Number.isFinite(thickness) ? thickness : 0.028);
    const cHex = colorHex !== undefined ? colorHex : INK;
    const key = tVal.toFixed(4) + '|' + cHex;
    if (outlineMatPool.has(key)) return outlineMatPool.get(key);

    const mat = new T.MeshBasicMaterial({
      color: cHex,
      side: T.BackSide,
      fog: true
    });
    mat.userData.noToon = true;
    mat.userData.isOutline = true;
    mat.userData.shared = true;

    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uOutThick = { value: tVal };
      shader.uniforms.uScreenH = shared.uToonScreenH;

      shader.vertexShader = `#include <common>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
uniform float uOutThick;
uniform float uScreenH;
attribute vec3 dn;
void main() {
  #include <morphinstance_vertex>
  float dnLen = length(dn);
  vec3 objectNormal = dnLen > 1e-5 ? dn / dnLen : normal;
  float objR = dnLen > 1e-5 ? dnLen : 1.0;
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  vec4 bv = vec4(objectNormal * objR, 0.0);
  #ifdef USE_INSTANCING
    bv = instanceMatrix * bv;
  #endif
  float viewRadius = max(length((modelViewMatrix * bv).xyz), 0.02);
  #include <defaultnormal_vertex>
  vec3 kn = transformedNormal;
  #ifdef FLIP_SIDED
    kn = -kn;
  #endif
  kn = normalize(kn);
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #include <fog_vertex>

  // View-consistent screen-aware extrusion (clamped so outlines never explode far or close).
  vec2 kd = kn.xy / max(length(kn.xy), 1e-4);
  kd *= 0.94 + 0.16 * dot(kd, vec2(0.55, -0.83));
  float per = projectionMatrix[2][3] != 0.0 ? 1.0 / max(-mvPosition.z, 0.25) : 1.0;
  float projY = projectionMatrix[1][1];
  float kWorld = uOutThick * projY * per;
  float kMin = 2.0 / max(uScreenH, 480.0);
  float kMax = min(0.022, viewRadius * 0.24 * projY * per);
  float k = clamp(kWorld, min(kMin, kMax), kMax);

  #ifdef USE_SKINNING
    float backPush = 0.09;
  #else
    float backPush = 0.028;
  #endif
  vec4 q = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - backPush * viewRadius, 1.0);
  gl_Position.z = q.z / q.w * gl_Position.w;
  gl_Position.xy += kd * k * vec2(projectionMatrix[0][0] / max(projY, 1e-4), 1.0) * gl_Position.w;
}`;

      shader.fragmentShader = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
void main() {
  gl_FragColor = vec4(diffuse, opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
    };
    mat.customProgramCacheKey = function () { return 'marsToonOutline2'; };
    outlineMatPool.set(key, mat);
    return mat;
  }

  function addOutline(mesh, thickness, colorHex, opts) {
    if (!mesh || !mesh.isMesh || !mesh.geometry || !mesh.geometry.attributes.position) return null;
    opts = opts || {};
    mesh.userData = mesh.userData || {};
    if (mesh.userData.isOutline || mesh.userData._toonOutline) return mesh.userData._toonOutline || null;
    if ((mesh.userData.noOutline || mesh.userData.softShadow) && !opts.force) return null;

    const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!opts.force && srcMat) {
      if ((srcMat.transparent && srcMat.opacity < 0.9) || srcMat.depthWrite === false || srcMat.blending === T.AdditiveBlending) {
        return null;
      }
    }

    const g = mesh.geometry;
    if (g.attributes.position.count < 12) return null;
    computeSmoothNormals(g);

    const tVal = thickness !== undefined ? thickness : 0.028;
    const cHex = colorHex !== undefined ? colorHex : INK;
    const mat = getOutlineMaterial(tVal, cHex);

    let outline;
    if (mesh.isSkinnedMesh && mesh.skeleton) {
      outline = new T.SkinnedMesh(g, mat);
      outline.bindMode = mesh.bindMode;
      outline.bind(mesh.skeleton, mesh.bindMatrix);
    } else if (mesh.isInstancedMesh) {
      outline = new T.InstancedMesh(g, mat, mesh.instanceMatrix.count);
      outline.instanceMatrix = mesh.instanceMatrix;
      Object.defineProperty(outline, 'count', {
        get: function () { return mesh.count; },
        set: function () {}
      });
    } else {
      outline = new T.Mesh(g, mat);
    }

    if (mesh.morphTargetInfluences) {
      outline.morphTargetInfluences = mesh.morphTargetInfluences;
      outline.morphTargetDictionary = mesh.morphTargetDictionary;
    }

    outline.name = 'toon-outline';
    outline.userData.isOutline = true;
    outline.userData.noOutline = true;
    outline.userData.noToon = true;
    outline.castShadow = false;
    outline.receiveShadow = false;
    outline.frustumCulled = mesh.frustumCulled;
    outline.renderOrder = mesh.renderOrder;
    outline.raycast = NOOP;

    mesh.add(outline);
    mesh.userData._toonOutline = outline;
    return outline;
  }

  // ---- Smart Scene & Object Stylization ----------------------------------------
  const SKIP_OUTLINE_NAME = /sky|dome|star|aurora|rainbow|nebula|cloud|puff|fluff|vapor|steam|mist|fog|veil|backdrop|panorama|ridge|terrain|ground|floor|deck|path|ice|dune|lava|water|river|shadow|glow|halo|aura|beam|ray|particle|dust|footprint|spark|trail|glass|visor|window|lens|panel|sign|plaque|poster|photo/i;
  const CLOUD_NAME = /cloud|bulut|puff|fluff|vapor|steam|mist|foam/i;
  const TERRAIN_NAME = /terrain|ground|floor|zemin|dune|kumul|ridge|mesa|hill|cliff|canyon|kanyon|path|sand|soil|surface|crater|plateau|island|yamaç|tepe|kayalık/i;
  const _box = new T.Box3();
  const _size = new T.Vector3();

  function isCloudMesh(mesh) {
    if (!mesh || !mesh.isMesh) return false;
    if (mesh.userData && mesh.userData.softShadow) return true;
    for (let p = mesh, depth = 0; p && depth < 3; p = p.parent, depth++) {
      if (p.userData && p.userData.softShadow) return true;
      if (p.name && CLOUD_NAME.test(p.name)) return true;
    }
    const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (srcMat && srcMat.color && !srcMat.map && !srcMat.vertexColors) {
      const c = srcMat.color;
      const lum = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
      const chroma = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
      if (lum > 0.89 && chroma < 0.09 && (srcMat.roughness === undefined || srcMat.roughness >= 0.7) && !(srcMat.metalness > 0.15) && mesh.userData && mesh.userData.noOutline) {
        return true;
      }
    }
    return false;
  }

  function isTerrainMesh(mesh) {
    if (!mesh || !mesh.isMesh) return false;
    for (let p = mesh, depth = 0; p && depth < 2; p = p.parent, depth++) {
      if (p.name && TERRAIN_NAME.test(p.name)) return true;
    }
    const g = mesh.geometry;
    if (g && g.attributes && g.attributes.position) {
      if (!g.boundingBox) g.computeBoundingBox();
      if (g.boundingBox) {
        _box.copy(g.boundingBox);
        _box.getSize(_size);
        const w = _size.x * Math.abs(mesh.scale.x || 1);
        const d = _size.z * Math.abs(mesh.scale.z || 1);
        if (Math.max(w, d) > 18) return true;
      }
    }
    return false;
  }

  function shouldAutoOutline(mesh) {
    if (!mesh || !mesh.isMesh || !mesh.geometry || !mesh.geometry.attributes.position) return false;
    if (mesh.userData && (mesh.userData.noOutline || mesh.userData.softShadow || mesh.userData.isOutline || mesh.userData._toonOutline)) return false;
    if (isCloudMesh(mesh)) return false;
    if (mesh.name && SKIP_OUTLINE_NAME.test(mesh.name)) return false;
    if (mesh.parent && mesh.parent.name && /space-sky|distant|terrain|sky|cloud|bulut|footprint|guide/i.test(mesh.parent.name)) return false;

    const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!srcMat) return false;
    if (srcMat.transparent || srcMat.depthWrite === false || srcMat.side === T.BackSide) return false;
    if (srcMat.isShaderMaterial || srcMat.isMeshBasicMaterial) return false;
    // Skip very bright matte white cloud-like puff spheres so they never get heavy black ink rings.
    if (srcMat.color && !srcMat.map && !srcMat.vertexColors) {
      const c = srcMat.color;
      const lum = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
      const chroma = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
      if (lum > 0.92 && chroma < 0.06 && (srcMat.roughness === undefined || srcMat.roughness >= 0.72) && !(srcMat.metalness > 0.12)) {
        return false;
      }
    }

    const g = mesh.geometry;
    if (g.attributes.position.count < 18 || g.attributes.position.count > 26000) return false;
    if (!g.boundingBox) g.computeBoundingBox();
    if (!g.boundingBox) return false;

    _box.copy(g.boundingBox);
    _box.getSize(_size);
    const sx = Math.abs(mesh.scale.x || 1);
    const sy = Math.abs(mesh.scale.y || 1);
    const sz = Math.abs(mesh.scale.z || 1);
    const w = _size.x * sx, h = _size.y * sy, d = _size.z * sz;
    const maxDim = Math.max(w, h, d);
    const minDim = Math.min(w, h, d);

    // Skip huge background terrains/strips, ultra-flat cards, or microscopic specks.
    if (maxDim > 18 || maxDim < 0.08) return false;
    if (minDim < 0.008 && maxDim > 1.2) return false;
    return true;
  }

  function stylizeObject(obj, opts) {
    if (!obj) return obj;
    opts = opts || {};
    const doOutline = opts.outline !== false;
    const thickness = opts.thickness !== undefined ? opts.thickness : 0.026;
    const inkColor = opts.inkColor !== undefined ? opts.inkColor : INK;
    const matOpts = opts.material || null;
    const warmPlanet = M.planet === 'mars' || M.planet === 'venus';
    const terrainMatOpts = {
      saturation: warmPlanet ? 1.28 : 1.22,
      spec: 0.42,
      rim: 0.26,
      soft: 0.095,
      mix: 0.90,
      lift: warmPlanet ? [0.058, 0.034, 0.036] : [0.034, 0.026, 0.042]
    };
    const cloudMatOpts = {
      saturation: 1.08,
      spec: 0.18,
      rim: 0.32,
      soft: 0.15,
      mix: 0.88,
      cloud: 1.0,
      lift: [0.045, 0.042, 0.055]
    };

    const toOutline = [];
    obj.traverse(function (o) {
      if (!o.isMesh || (o.userData && o.userData.isOutline)) return;
      const cloud = isCloudMesh(o);
      if (cloud) {
        o.castShadow = false;
        o.receiveShadow = false;
        if (o.material) upgradeMaterial(o.material, matOpts || cloudMatOpts);
        return;
      }
      if (o.material) {
        upgradeMaterial(o.material, matOpts || (isTerrainMesh(o) ? terrainMatOpts : null));
      }
      if (doOutline && (opts.forceOutline || shouldAutoOutline(o))) {
        toOutline.push(o);
      }
    });

    for (let i = 0; i < toOutline.length; i++) {
      addOutline(toOutline[i], thickness, inkColor, { force: !!opts.forceOutline });
    }
    return obj;
  }

  function stylizeScene(scene, renderer, planetId) {
    if (!scene) return;
    const pid = planetId || M.planet || 'mars';
    const pal = applyPaletteUniforms(pid);
    updateScreenMetric();

    if (renderer) {
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
    }

    // Harmonize existing scene lights gently toward the joyful storybook palette.
    const sunTarget = new T.Color(pal.sunColor);
    const hemiSky = new T.Color(pal.ambientSky);
    const hemiGnd = new T.Color(pal.ambientGround);
    const rimTarget = new T.Color(pal.rimColor);
    let dirCount = 0;

    scene.traverse(function (o) {
      if (o.isHemisphereLight) {
        o.color.lerp(hemiSky, 0.45);
        o.groundColor.lerp(hemiGnd, 0.45);
        o.intensity = Math.max(o.intensity, 1.85);
      } else if (o.isDirectionalLight) {
        if (dirCount === 0) {
          o.color.lerp(sunTarget, 0.45);
          o.intensity = Math.max(o.intensity, 2.75);
        } else {
          o.color.lerp(rimTarget, 0.45);
          o.intensity = Math.max(o.intensity, 1.05);
        }
        dirCount++;
      }
    });

    // Gently brighten fog tint toward the joyful horizon without altering visibility distance.
    if (scene.fog && scene.fog.color) {
      scene.fog.color.lerp(new T.Color(pal.fog), 0.35);
    }

    stylizeObject(scene, { outline: true, thickness: 0.026, inkColor: INK });
  }

  // ---- Adorable 3D Cartoon Eyes + Blush Cheeks + Smiling Mouth ------------------
  const eyeGeos = {};
  const eyeMats = {};

  function getEyeResources() {
    if (!eyeGeos.sphere) {
      eyeGeos.sphere = new T.SphereGeometry(1, 14, 10);
      eyeGeos.blush = new T.SphereGeometry(1, 12, 8);
      eyeGeos.mouth = new T.TorusGeometry(0.24, 0.042, 8, 18, Math.PI * 0.78);
      eyeGeos.sphere.userData.shared = true;
      eyeGeos.blush.userData.shared = true;
      eyeGeos.mouth.userData.shared = true;

      eyeMats.white = new T.MeshBasicMaterial({ color: 0xffffff });
      eyeMats.white.userData.noToon = true; eyeMats.white.userData.shared = true;
      eyeMats.iris = new T.MeshBasicMaterial({ color: INK });
      eyeMats.iris.userData.noToon = true; eyeMats.iris.userData.shared = true;
      eyeMats.shine = new T.MeshBasicMaterial({ color: 0xffffff });
      eyeMats.shine.userData.noToon = true; eyeMats.shine.userData.shared = true;
      eyeMats.blush = new T.MeshBasicMaterial({ color: 0xff7da8, transparent: true, opacity: 0.72 });
      eyeMats.blush.userData.noToon = true; eyeMats.blush.userData.shared = true;
      eyeMats.mouth = new T.MeshBasicMaterial({ color: INK });
      eyeMats.mouth.userData.noToon = true; eyeMats.mouth.userData.shared = true;
      eyeMats.lid = new T.MeshBasicMaterial({ color: INK });
      eyeMats.lid.userData.noToon = true; eyeMats.lid.userData.shared = true;
    }
    return { g: eyeGeos, m: eyeMats };
  }

  function makeCuteEyes(scale, opts) {
    scale = scale !== undefined ? scale : 1;
    opts = opts || {};
    const res = getEyeResources();
    const g = new T.Group();
    g.name = 'cute-eyes';

    const spacing = opts.spacing !== undefined ? opts.spacing : 0.34;
    const showMouth = opts.mouth !== false;
    const showBlush = opts.blush !== false;
    const eyes = [];
    const pupils = [];
    const cheeks = [];

    for (let s = -1; s <= 1; s += 2) {
      const eye = new T.Group();
      eye.position.set(s * spacing, 0.06, 0);

      // White sclera with crisp ink rim behind it.
      const rim = new T.Mesh(res.g.sphere, res.m.lid);
      rim.scale.set(0.195, 0.225, 0.075);
      rim.position.z = -0.025;
      rim.userData.noOutline = true;
      eye.add(rim);

      const sclera = new T.Mesh(res.g.sphere, res.m.white);
      sclera.scale.set(0.165, 0.195, 0.085);
      sclera.userData.noOutline = true;
      eye.add(sclera);

      const pupilGrp = new T.Group();
      pupilGrp.position.set(0, -0.01, 0.055);
      const iris = new T.Mesh(res.g.sphere, res.m.iris);
      iris.scale.set(0.118, 0.145, 0.065);
      iris.userData.noOutline = true;
      pupilGrp.add(iris);

      // Big glossy top-left catchlight + tiny lower-right twinkle dot!
      const catch1 = new T.Mesh(res.g.sphere, res.m.shine);
      catch1.scale.set(0.048, 0.055, 0.032);
      catch1.position.set(-0.042, 0.052, 0.048);
      catch1.userData.noOutline = true;
      pupilGrp.add(catch1);

      const catch2 = new T.Mesh(res.g.sphere, res.m.shine);
      catch2.scale.set(0.022, 0.024, 0.022);
      catch2.position.set(0.044, -0.044, 0.046);
      catch2.userData.noOutline = true;
      pupilGrp.add(catch2);

      eye.add(pupilGrp);
      g.add(eye);
      eyes.push(eye);
      pupils.push(pupilGrp);

      if (showBlush) {
        const cheek = new T.Mesh(res.g.blush, res.m.blush);
        cheek.scale.set(0.145, 0.085, 0.045);
        cheek.position.set(s * (spacing + 0.14), -0.14, 0.02);
        cheek.userData.noOutline = true;
        g.add(cheek);
        cheeks.push(cheek);
      }
    }

    let mouth = null;
    if (showMouth) {
      mouth = new T.Mesh(res.g.mouth, res.m.mouth);
      mouth.position.set(0, -0.06, 0.05);
      mouth.rotation.z = Math.PI * 1.11;
      mouth.scale.set(0.75, 0.72, 0.8);
      mouth.userData.noOutline = true;
      g.add(mouth);
    }

    g.scale.setScalar(scale);
    const phase = opts.phase !== undefined ? opts.phase : Math.random() * 10;

    g.userData.updateEyes = function (t, mood) {
      const m = mood || 'idle';
      // Natural lively blinking every ~3.4 seconds.
      const cyc = (t + phase) % 3.4;
      let blink = 1;
      if (cyc > 3.22) {
        const u = (cyc - 3.22) / 0.18;
        blink = Math.abs(Math.cos(u * Math.PI));
        blink = Math.max(0.12, blink);
      }

      const happy = m === 'happy' || m === 'joy';
      const wide = m === 'surprised' || m === 'excited';
      const sy = happy ? 0.42 + 0.08 * Math.sin(t * 9) : wide ? 1.18 : blink;
      const sx = happy ? 1.16 : wide ? 1.10 : 1 + (1 - blink) * 0.14;
      const lookX = m === 'curious' ? Math.sin(t * 1.8 + phase) * 0.032 : Math.sin(t * 0.9 + phase) * 0.014;
      const lookY = happy ? 0.02 : Math.cos(t * 1.1 + phase) * 0.01;

      for (let i = 0; i < eyes.length; i++) {
        eyes[i].scale.set(sx, sy, 1);
        pupils[i].position.x = lookX;
        pupils[i].position.y = -0.01 + lookY;
      }
      for (let i = 0; i < cheeks.length; i++) {
        const cs = happy ? 1.24 + 0.10 * Math.sin(t * 7) : 1.0;
        cheeks[i].scale.set(0.145 * cs, 0.085 * cs, 0.045);
      }
      if (mouth) {
        const ms = happy ? 1.18 : wide ? 0.85 : 1.0;
        mouth.scale.set(0.75 * ms, 0.72 * (happy ? 1.25 : 1.0), 0.8);
      }
    };

    return g;
  }

  // ---- Chunky Cel-Shaded Ink-Outlined 3D 5-Pointed Star Collectible ------------
  let sharedStarGeo = null;
  let sharedRingGeo = null;

  function getStarGeometry() {
    if (sharedStarGeo) return sharedStarGeo;
    const shape = new T.Shape();
    const pts = 5, outer = 0.56, inner = 0.27;
    for (let i = 0; i < pts * 2; i++) {
      const a = (i / (pts * 2)) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? outer : inner;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    sharedStarGeo = new T.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.065,
      bevelSegments: 2,
      curveSegments: 4
    });
    sharedStarGeo.center();
    computeSmoothNormals(sharedStarGeo);
    sharedStarGeo.userData.shared = true;
    return sharedStarGeo;
  }

  function makeStarCollectible(colorHex, opts) {
    opts = opts || {};
    const cHex = colorHex !== undefined ? colorHex : 0xffdc3c;
    const grp = new T.Group();
    grp.name = 'star-collectible';

    const bodyMat = makeMat(cHex, {
      roughness: 0.20,
      metalness: 0.08,
      emissive: cHex,
      emissiveIntensity: 0.36,
      spec: 1.45,
      rim: 0.78,
      saturation: 1.32
    });
    const starMesh = new T.Mesh(getStarGeometry(), bodyMat);
    starMesh.castShadow = true;
    grp.add(starMesh);
    addOutline(starMesh, 0.032, INK, { force: true });

    if (!sharedRingGeo) { sharedRingGeo = new T.TorusGeometry(0.74, 0.024, 8, 28); sharedRingGeo.userData.shared = true; }
    const ringMat = new T.MeshBasicMaterial({
      color: 0xfff5ad,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    ringMat.userData.noToon = true;
    const ring = new T.Mesh(sharedRingGeo, ringMat);
    ring.userData.noOutline = true;
    grp.add(ring);

    let eyes = null;
    if (opts.face) {
      eyes = makeCuteEyes(0.42, { spacing: 0.30, mouth: true, blush: true });
      eyes.position.set(0, -0.02, 0.19);
      starMesh.add(eyes);
    }

    const phase = opts.phase !== undefined ? opts.phase : Math.random() * 6.28;
    grp.userData.starMesh = starMesh;
    grp.userData.glowRing = ring;
    grp.userData.updateStar = function (t) {
      const bob = Math.sin(t * 2.8 + phase);
      starMesh.position.y = bob * 0.11;
      starMesh.rotation.y = Math.sin(t * 1.45 + phase) * 0.55;
      starMesh.rotation.z = Math.sin(t * 2.1 + phase) * 0.09;
      const sq = 1 + Math.sin(t * 5.6 + phase) * 0.04;
      starMesh.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      ring.rotation.z = t * 0.9 + phase;
      ring.rotation.x = Math.sin(t * 1.2 + phase) * 0.35;
      ring.scale.setScalar(0.94 + 0.10 * Math.sin(t * 3.2 + phase));
      if (eyes && eyes.userData.updateEyes) eyes.userData.updateEyes(t, 'happy');
    };

    return grp;
  }

  M.toon = {
    INK,
    INK_COLOR,
    PALETTES,
    RAINBOW,
    shared,
    getPalette,
    applyPaletteUniforms,
    makeMat,
    upgradeMaterial,
    computeSmoothNormals,
    addOutline,
    stylizeObject,
    stylizeScene,
    makeCuteEyes,
    makeStarCollectible
  };
})(window.MARS);
