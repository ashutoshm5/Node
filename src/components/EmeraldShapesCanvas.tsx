import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

const STUDIO_SHADING_GLSL = /* glsl */ `
  vec3 acesToneMap(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  vec3 sampleStudioEnv(vec3 dir, float rough) {
    vec3 d = normalize(dir);
    float blur = mix(0.03, 0.30, rough);

    vec3 env = mix(vec3(0.002, 0.011, 0.010), vec3(0.007, 0.034, 0.031), smoothstep(-0.5, 0.85, d.y));

    float topBox = smoothstep(0.66 - blur, 0.84 + blur, d.y) *
                   smoothstep(-0.20 - blur, 0.35 + blur, d.z);
    env += vec3(0.76, 1.00, 0.95) * topBox * 2.1;

    float leftStrip = smoothstep(0.56 - blur, 0.80 + blur, -d.x) *
                      smoothstep(0.18 - blur, 0.62 + blur, d.z) *
                      smoothstep(-0.65, 0.85, d.y + 0.25);
    env += vec3(0.36, 0.94, 0.85) * leftStrip * 1.85;

    float rightStrip = smoothstep(0.58 - blur, 0.82 + blur, d.x) *
                       smoothstep(0.18 - blur, 0.62 + blur, d.z);
    env += vec3(0.58, 0.98, 0.92) * rightStrip * 1.55;

    float frontFill = smoothstep(0.68 - blur, 0.96 + blur, d.z) *
                      smoothstep(-0.35, 0.65, d.y);
    env += vec3(0.12, 0.45, 0.41) * frontFill * 0.65;

    float bottomFill = smoothstep(0.45 - blur, 0.90 + blur, -d.y);
    env += vec3(0.025, 0.16, 0.145) * bottomFill * 0.65;

    float backRim = smoothstep(0.62 - blur, 0.90 + blur, -d.z) *
                    smoothstep(0.0, 0.75, d.y + 0.2);
    env += vec3(0.24, 0.84, 0.76) * backRim * 1.15;

    return env;
  }

  vec3 shadeEmeraldStudio(vec3 N, vec3 V, float ao) {
    N = normalize(N);
    V = normalize(V);
    float NdotV = max(dot(N, V), 0.001);
    vec3 R = reflect(-V, N);

    vec3 albedo = vec3(0.014, 0.18, 0.16);

    vec3 L1 = normalize(vec3(0.45, 0.72, 0.65));
    vec3 L2 = normalize(vec3(-0.65, -0.25, 0.55));
    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    vec3 diffuse = albedo * (0.18 + 0.55 * diff1 + 0.22 * diff2) * ao;

    float fresnel = pow(1.0 - NdotV, 5.0);
    vec3 metalTint = mix(vec3(0.06, 0.44, 0.39), vec3(0.55, 0.95, 0.89), fresnel);
    vec3 envMetal = sampleStudioEnv(R, 0.15) * metalTint * (0.65 + 0.35 * ao);

    float coatF = 0.04 + 0.96 * fresnel;
    vec3 envCoat = sampleStudioEnv(R, 0.02) * coatF * 0.95;

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 120.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 80.0);
    vec3 directSpec = vec3(0.75, 1.0, 0.96) * spec1 * 0.95 +
                      vec3(0.32, 0.88, 0.80) * spec2 * 0.40;

    float rim = pow(1.0 - NdotV, 3.4);
    vec3 rimGlow = vec3(0.14, 0.66, 0.59) * rim * 0.30 * ao;

    vec3 col = diffuse * 0.35 + envMetal + envCoat + directSpec + rimGlow;
    col = acesToneMap(col * 0.88);
    col = pow(col, vec3(1.0 / 2.2));
    return col;
  }
`;

const RAYMARCH_VERT = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function createRaymarchMaterial(sdfBodyGLSL: string, boundHalfSize = 1.38) {
  const frag = /* glsl */ `
    precision highp float;
    uniform vec3 uLocalCamPos;
    uniform mat4 uModelMatrix;
    varying vec3 vLocalPos;

    ${STUDIO_SHADING_GLSL}

    ${sdfBodyGLSL}

    vec2 intersectBox(vec3 ro, vec3 rd, vec3 b) {
      vec3 m = 1.0 / (rd + vec3(1e-7));
      vec3 n = m * ro;
      vec3 k = abs(m) * b;
      vec3 t1 = -n - k;
      vec3 t2 = -n + k;
      float tN = max(max(t1.x, t1.y), t1.z);
      float tF = min(min(t2.x, t2.y), t2.z);
      return vec2(max(tN, 0.0), tF);
    }

    vec3 calcNormal(vec3 p) {
      const float h = 0.0005;
      const vec2 k = vec2(1.0, -1.0);
      return normalize(
        k.xyy * mapSDF(p + k.xyy * h) +
        k.yyx * mapSDF(p + k.yyx * h) +
        k.yxy * mapSDF(p + k.yxy * h) +
        k.xxx * mapSDF(p + k.xxx * h)
      );
    }

    float calcAO(vec3 pos, vec3 nor) {
      float occ = 0.0;
      float sca = 1.0;
      for (int i = 0; i < 5; i++) {
        float h = 0.02 + 0.11 * float(i) / 4.0;
        float d = mapSDF(pos + h * nor);
        occ += (h - d) * sca;
        sca *= 0.78;
      }
      return clamp(1.0 - 2.4 * occ, 0.15, 1.0);
    }

    void main() {
      vec3 ro = uLocalCamPos;
      vec3 rd = normalize(vLocalPos - ro);

      vec2 hit = intersectBox(ro, rd, vec3(${boundHalfSize.toFixed(2)}));
      if (hit.x >= hit.y) discard;

      float t = hit.x;
      float tMax = hit.y;
      bool found = false;

      for (int i = 0; i < 110; i++) {
        vec3 p = ro + rd * t;
        float d = mapSDF(p);
        if (d < 0.00035) {
          found = true;
          break;
        }
        t += d;
        if (t > tMax) break;
      }

      if (!found) discard;

      vec3 p = ro + rd * t;
      vec3 localN = calcNormal(p);
      float ao = calcAO(p, localN);

      vec3 worldN = normalize(mat3(uModelMatrix) * localN);
      vec3 worldP = (uModelMatrix * vec4(p, 1.0)).xyz;
      vec3 V = normalize(cameraPosition - worldP);

      vec3 col = shadeEmeraldStudio(worldN, V, ao);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uLocalCamPos: { value: new THREE.Vector3() },
      uModelMatrix: { value: new THREE.Matrix4() },
    },
    vertexShader: RAYMARCH_VERT,
    fragmentShader: frag,
    side: THREE.BackSide,
    transparent: false,
  });
}

const CROSS_SDF = /* glsl */ `
  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  float sdCappedCylinderY(vec3 p, float h, float r) {
    vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
  }

  float mapSDF(vec3 p) {
    float h = 0.84;
    float r = 0.25;
    float bevel = 0.068;
    float cylY = sdCappedCylinderY(p, h, r) - bevel;
    float cylX = sdCappedCylinderY(p.yxz, h, r) - bevel;
    return smin(cylY, cylX, 0.56);
  }
`;

const STAR_SDF = /* glsl */ `
  float starImplicit(vec3 p) {
    vec3 a = abs(p) + vec3(0.0006);
    return pow(a.x / 1.18, 0.52) + pow(a.y / 1.18, 0.52) + pow(a.z / 0.36, 0.92) - 1.0;
  }

  float mapSDF(vec3 p) {
    float r = length(p);
    if (r > 1.32) return r - 1.22;
    float f = starImplicit(p);
    vec2 e = vec2(0.002, 0.0);
    vec3 g = vec3(
      starImplicit(p + e.xyy) - starImplicit(p - e.xyy),
      starImplicit(p + e.yxy) - starImplicit(p - e.yxy),
      starImplicit(p + e.yyx) - starImplicit(p - e.yyx)
    ) / (2.0 * e.x);
    return (f / max(length(g), 0.5)) * 0.58;
  }
`;

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number) {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

function easeInOutCubic(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Smooth polar-arc interpolation around origin so shapes orbit along the outer perimeter without crossing center copy. */
function lerpPolar(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  t: number,
): [number, number] {
  const aAng = Math.atan2(ay, ax);
  const bAng = Math.atan2(by, bx);
  let delta = bAng - aAng;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  const ang = aAng + delta * t;
  const r = lerp(Math.hypot(ax, ay), Math.hypot(bx, by), t);
  return [Math.cos(ang) * r, Math.sin(ang) * r];
}

export interface EmeraldShapesCanvasProps {
  /** Shared choreography clock in seconds (0 = start, >= 12.2 = final resting state). */
  timelineRef: MutableRefObject<number>;
}

export default function EmeraldShapesCanvas({ timelineRef }: EmeraldShapesCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer: any;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.1, 100);
    camera.position.set(0, 0, 9.6);

    const boxGeo = new THREE.BoxGeometry(2.76, 2.76, 2.76);
    const crossMat = createRaymarchMaterial(CROSS_SDF, 1.38);
    const crossMesh = new THREE.Mesh(boxGeo, crossMat);
    scene.add(crossMesh);

    const starMat = createRaymarchMaterial(STAR_SDF, 1.38);
    const starMesh = new THREE.Mesh(boxGeo, starMat);
    scene.add(starMesh);

    const knotGeo = new THREE.TorusKnotGeometry(0.58, 0.215, 280, 56, 3, 4);
    const knotMat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec3 vLocalPos;
        ${STUDIO_SHADING_GLSL}
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ao = smoothstep(0.28, 0.92, length(vLocalPos));
          ao = mix(0.48, 1.0, ao);
          vec3 col = shadeEmeraldStudio(vWorldNormal, V, ao);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    scene.add(knotMesh);

    const BOTTOM_BLEED_PX = 240;
    let viewHalfH = 9.6 * Math.tan((34 * Math.PI) / 360);
    let viewHalfW = viewHalfH * 1.6;
    let sectionHalfH = viewHalfH;
    let sectionCenterY = 0;
    let isMobile = false;

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      viewHalfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      viewHalfW = viewHalfH * camera.aspect;
      // Map normalized ny in [-1, 1] strictly to the WhatWeDo section above the bottom bleed
      const sectionPx = Math.max(1, h - BOTTOM_BLEED_PX);
      const worldPerPx = (2 * viewHalfH) / h;
      sectionHalfH = (sectionPx / 2) * worldPerPx;
      sectionCenterY = (BOTTOM_BLEED_PX / 2) * worldPerPx;
      isMobile = w < 768;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const invMat = new THREE.Matrix4();
    const syncRaymarchCamera = (mesh: any) => {
      mesh.updateMatrixWorld();
      mesh.material.uniforms.uModelMatrix.value.copy(mesh.matrixWorld);
      invMat.copy(mesh.matrixWorld).invert();
      mesh.material.uniforms.uLocalCamPos.value.copy(camera.position).applyMatrix4(invMat);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    let rafId = 0;
    let idleTime = 0;
    let prevNow = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0, (now - prevNow) / 1000));
      prevNow = now;
      if (!inView || document.hidden) return;

      if (!reducedMotion.matches) {
        idleTime += dt;
      }

      const t = timelineRef.current;

      // Normalized phase progress (synchronized with WhatWeDoSection.tsx):
      // 0.0 -> 1.3s: 3D elements glide in
      const enterP = easeOutCubic(t / 1.3);
      // 5.2 -> 6.8s: Orbital sweep & anticlockwise spin to What is NODE pose
      const orbitP = easeInOutCubic((t - 5.2) / 1.6);
      // 10.7 -> 12.3s: Shrink and tuck to final WHAT WE DO corners
      const shrinkP = easeInOutCubic((t - 10.7) / 1.6);

      const responsiveScale = isMobile ? 0.62 : 1;
      const floatAmt = reducedMotion.matches ? 0 : 0.032;

      // --- KNOT (Top-Center -> Mid-Right -> Mid-Right tucked) ---
      let knotNx = lerp(0.0, 0.0, enterP);
      let knotNy = lerp(1.58, 0.9, enterP);
      let knotScale = lerp(0.92, 1.06, enterP);
      if (orbitP > 0) {
        [knotNx, knotNy] = lerpPolar(0.0, 0.9, 0.92, 0.14, orbitP);
      }
      if (shrinkP > 0) {
        knotNx = lerp(knotNx, 0.95, shrinkP);
        knotNy = lerp(knotNy, 0.05, shrinkP);
        knotScale = lerp(1.06, 0.86, shrinkP);
      }

      // --- CROSS (Bottom-Left -> Top-Left -> Upper-Left beside timeline) ---
      let crossNx = lerp(-1.48, -0.84, enterP);
      let crossNy = lerp(-1.38, -0.78, enterP);
      let crossScale = lerp(0.95, 1.18, enterP);
      if (orbitP > 0) {
        [crossNx, crossNy] = lerpPolar(-0.84, -0.78, -0.84, 0.76, orbitP);
      }
      if (shrinkP > 0) {
        crossNx = lerp(crossNx, -0.88, shrinkP);
        crossNy = lerp(crossNy, 0.42, shrinkP);
        crossScale = lerp(1.18, 0.88, shrinkP);
      }

      // --- STAR (Bottom-Right -> Bottom-Left-Center -> Bottom-Left uncropped extending toward next page) ---
      let starNx = lerp(1.48, 0.78, enterP);
      let starNy = lerp(-1.38, -0.74, enterP);
      let starScale = lerp(0.95, 1.18, enterP);
      if (orbitP > 0) {
        [starNx, starNy] = lerpPolar(0.78, -0.74, -0.34, -0.88, orbitP);
      }
      if (shrinkP > 0) {
        starNx = lerp(starNx, -0.78, shrinkP);
        starNy = lerp(starNy, -0.92, shrinkP);
        starScale = lerp(1.18, 0.84, shrinkP);
      }

      // Position in camera frustum world coordinates relative to WhatWeDoSection box
      knotMesh.position.set(
        knotNx * viewHalfW,
        sectionCenterY + knotNy * sectionHalfH + Math.sin(idleTime * 0.85) * floatAmt,
        0,
      );
      knotMesh.scale.setScalar(knotScale * responsiveScale);

      crossMesh.position.set(
        crossNx * viewHalfW,
        sectionCenterY + crossNy * sectionHalfH + Math.sin(idleTime * 0.85 + 2.1) * floatAmt,
        0,
      );
      crossMesh.scale.setScalar(crossScale * responsiveScale);

      starMesh.position.set(
        starNx * viewHalfW,
        sectionCenterY + starNy * sectionHalfH + Math.sin(idleTime * 0.85 + 4.2) * floatAmt,
        0,
      );
      starMesh.scale.setScalar(starScale * responsiveScale);

      // Anticlockwise Z/Y rotation surge during the orbit transition + gentle ambient motion
      const antiSpin = orbitP * Math.PI * 0.75;

      crossMesh.rotation.set(
        0.24 + Math.sin(idleTime * 0.55) * 0.14,
        -0.36 + Math.sin(idleTime * 0.42) * 0.24 + antiSpin * 0.35,
        -0.18 + antiSpin + Math.cos(idleTime * 0.35) * 0.06,
      );

      starMesh.rotation.set(
        Math.sin(idleTime * 0.5 + 1.0) * 0.14,
        Math.sin(idleTime * 0.45) * 0.28 + antiSpin * 0.4,
        antiSpin * 0.5 + Math.cos(idleTime * 0.38) * 0.05,
      );

      knotMesh.rotation.set(
        0.20 + Math.sin(idleTime * 0.48 + 2.0) * 0.16,
        idleTime * 0.22 + antiSpin * 0.5,
        idleTime * 0.15 + antiSpin,
      );

      syncRaymarchCamera(crossMesh);
      syncRaymarchCamera(starMesh);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      boxGeo.dispose();
      crossMat.dispose();
      starMat.dispose();
      knotGeo.dispose();
      knotMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [timelineRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 bottom-[-240px] z-[2]"
    />
  );
}
