import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const RIBBON_COLORS = Object.freeze({ background: '#0C0E0D', shadow: '#041512',
  emerald: '#003D35', metallic: '#007D70', turquoise: '#00BFA5', aqua: '#46EBD0', mint: '#A2FFED' });
const DEFAULT_CAMERA = [0, 1.4, 12];
const TAU = Math.PI * 2;
const clamp = THREE.MathUtils.clamp;

function makeStudio(renderer, palette) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(palette.shadow).multiplyScalar(0.4);
  const objects = [];
  function softbox(p, w, h, color, power) {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.position.set(...p); mesh.lookAt(0, 0, 0);
    studio.add(mesh); objects.push(g, m);
  }
  softbox([-4, 6, 5], 9, 4, palette.mint, 3.5);
  softbox([5, 2, -4], 8, 2, palette.aqua, 4);
  softbox([0, -4, 3], 12, 1, palette.metallic, 2);
  softbox([2, 1, 6], 3, 5, palette.turquoise, 1.3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(studio, 0.05, 0.1, 40);
  pmrem.dispose(); objects.forEach(o => o.dispose()); return target;
}

/** Real-time 3D ribbon. Dimensions are world units; angles are radians.
 * animationSpeed=1 gives a 22-second temporal cycle. No camera animation.
 * panelSpacing is minimum spacing; conservative curvature clearance may enlarge it.
 */
export function KineticRibbon({
  panelCount = 85, panelHeight = 1.8, panelDepth = 1.4, panelThickness = 0.12,
  bevelRadius = 0.035, panelSpacing = 0.16, waveAmplitude = 0.55,
  waveFrequency = 2.25, twistIntensity = 1.25, animationSpeed = 1,
  materialColors = RIBBON_COLORS, reflectionIntensity = 1.15, transparency = 0.35,
  cameraPosition = DEFAULT_CAMERA, backgroundOpacity = 1,
  paused = false, respectReducedMotion = true, className, style, onReady, onError,
}) {
  const host = useRef(null), controls = useRef(null), callbacks = useRef({});
  callbacks.current = { onReady, onError };
  const [error, setError] = useState(''), [revision, setRevision] = useState(0);
  const palette = { ...RIBBON_COLORS, ...materialColors };
  const count = clamp(Math.round(panelCount) || 85, 12, 200);
  const height = Math.max(0.1, panelHeight), depth = Math.max(0.1, panelDepth);
  const thickness = clamp(panelThickness, 0.01, Math.min(height, depth) * 0.4);
  const amplitude = clamp(waveAmplitude, 0, 3), frequency = clamp(waveFrequency, 0.25, 4);
  const opacity = clamp(backgroundOpacity, 0, 1);

  useEffect(() => {
    let renderer, composer, geometry, environment, resizeObserver, intersectionObserver;
    let ssao, renderPass, bloom, output;
    const materials = [], meshes = [];
    const element = host.current;
    let frame = 0, disposed = false, broken = false, inView = false, last = null, time = 0;
    let width = 1, sectionHeight = 400, dpr = 1, frameSum = 0, frameCount = 0;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(pointer: coarse)').matches;
    const maxDpr = Math.min(devicePixelRatio || 1, mobile ? 1.35 : 1.8);
    dpr = maxDpr;
    const live = { speed: animationSpeed, paused, twist: twistIntensity,
      reflection: reflectionIntensity, transmission: transparency };
    let render = () => {}, start = () => {};
    const stop = () => { cancelAnimationFrame(frame); frame = 0; last = null; };
    const visibility = () => { stop(); if (!document.hidden) { render(); start(); } };
    const reduced = () => { stop(); render(); start(); };
    const fail = message => { broken = true; stop(); setError(message); callbacks.current.onError?.(new Error(message)); };
    const lost = event => { event.preventDefault(); fail('Graphics connection interrupted. Waiting for recovery.'); };
    const restored = () => { if (!disposed) setRevision(v => v + 1); };
    let canvas;
    try {
      setError(''); canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', { alpha: opacity < 1, antialias: true, premultipliedAlpha: false });
      if (!context) throw new Error('WebGL 2 is required to display this sculpture.');
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: opacity < 1, antialias: true, premultipliedAlpha: false });
      renderer.setClearColor(palette.background, opacity);
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.debug.onShaderError = (gl, program, vert, frag) => {
        console.error(gl.getProgramInfoLog(program), gl.getShaderInfoLog(vert), gl.getShaderInfoLog(frag));
        fail('The graphics driver could not compile the ribbon material.');
      };
      canvas.style.cssText = 'display:block;width:100%;height:100%';
      canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Turquoise glass and emerald metal plates forming a slowly twisting horizontal ribbon');
      element.appendChild(canvas); canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', restored);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      camera.position.set(...cameraPosition); camera.lookAt(0, 0, 0);
      environment = makeStudio(renderer, palette); scene.environment = environment.texture;
      geometry = new RoundedBoxGeometry(thickness, height, depth, mobile ? 3 : 5,
        Math.min(bevelRadius, thickness * 0.45, height * 0.1, depth * 0.1));

      // Three shared material batches preserve individual colors while keeping draw calls low.
      const recipes = [
        { metalness: 0.35, roughness: 0.18, transmission: 1 },
        { metalness: 0.08, roughness: 0.25, transmission: 1.65 },
        { metalness: 0.62, roughness: 0.2, transmission: 0.25 },
      ];
      const membership = Array.from({ length: count }, (_, i) => i % 11 === 3 ? 2 : i % 4 === 0 ? 1 : 0);
      const instanceIndices = new Int16Array(count);
      const batchCounts = [0, 0, 0];
      membership.forEach((batch, i) => { instanceIndices[i] = batchCounts[batch]++; });
      recipes.forEach((recipe, batch) => {
        const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: recipe.metalness,
          roughness: recipe.roughness, transmission: clamp(live.transmission * recipe.transmission, 0, 0.9),
          thickness, ior: 1.45, clearcoat: 1, clearcoatRoughness: 0.12,
          attenuationColor: new THREE.Color(palette.emerald), attenuationDistance: thickness * 7,
          envMapIntensity: live.reflection });
        const mesh = new THREE.InstancedMesh(geometry, mat, batchCounts[batch]);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
        mesh.name = ['turquoise alloy', 'frosted glass', 'dark emerald'][batch];
        materials.push(mat); meshes.push(mesh); scene.add(mesh);
      });
      const color = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const mix = 0.5 + 0.5 * Math.sin(i * 0.62 + 0.7 * Math.sin(i * 0.19));
        color.set(palette.metallic).lerp(new THREE.Color(palette.turquoise), mix * 0.8);
        if (membership[i] === 1) color.lerp(new THREE.Color(palette.mint), 0.22);
        if (membership[i] === 2) color.lerp(new THREE.Color(palette.emerald), 0.65);
        meshes[membership[i]].setColorAt(instanceIndices[i], color);
      }
      function light(c, energy, p) { const l = new THREE.DirectionalLight(c, energy); l.position.set(...p); scene.add(l); }
      light(palette.mint, 2.4, [-5, 6, 4]); light(palette.aqua, 1.6, [4, 2, -3]); light(palette.emerald, 1.1, [0, -2, 4]);

      // Conservative separation proof for each pair: projected thickness plus
      // maximum radial support from tangent bending is smaller than the chord.
      // Torsion around the tangent cannot exceed this radial support bound.
      const radial = Math.hypot(height, depth) / 2;
      const curvatureCoefficient = 0.72 + 0.28 * 0.55 ** 2 + 0.22 * 0.73 ** 2;
      const c = 2 * radial * amplitude * curvatureCoefficient * (TAU * frequency / (count - 1)) ** 2;
      const base = thickness + 0.022;
      const safeSpacing = (base + Math.sqrt(base * base + 4 * c)) / 2;
      const minimumSpacing = Math.max(panelSpacing, safeSpacing * 1.04);
      let spacing = minimumSpacing;
      let length = (count - 1) * spacing;
      let k = TAU * frequency / length;
      const tangent = new THREE.Vector3(), normal = new THREE.Vector3(), binormal = new THREE.Vector3();
      const previousTangent = new THREE.Vector3(), transport = new THREE.Quaternion();
      const basis = new THREE.Matrix4(), orientation = new THREE.Quaternion(), twist = new THREE.Quaternion();
      const axis = new THREE.Vector3(1, 0, 0), matrix = new THREE.Matrix4();
      const position = new THREE.Vector3(), unitScale = new THREE.Vector3(1, 1, 1);
      function pose() {
        const phase = TAU * time / 22;
        for (let i = 0; i < count; i++) {
          const x = (i / (count - 1) - 0.5) * length;
          const a = k * x - phase, b = 0.55 * k * x - 2 * phase + 0.8;
          const zPhase = 0.73 * k * x - phase + 0.4;
          position.set(x, amplitude * (0.72 * Math.sin(a) + 0.28 * Math.sin(b)),
            amplitude * 0.22 * Math.sin(zPhase));
          tangent.set(1, amplitude * k * (0.72 * Math.cos(a) + 0.154 * Math.cos(b)),
            amplitude * 0.22 * 0.73 * k * Math.cos(zPhase)).normalize();
          if (i === 0) {
            normal.set(0, 1, 0).addScaledVector(tangent, -tangent.y).normalize();
          } else {
            transport.setFromUnitVectors(previousTangent, tangent); normal.applyQuaternion(transport);
            normal.addScaledVector(tangent, -normal.dot(tangent)).normalize();
          }
          binormal.crossVectors(tangent, normal).normalize();
          basis.makeBasis(tangent, normal, binormal); orientation.setFromRotationMatrix(basis);
          const roll = 0.5 + live.twist * (0.86 * Math.sin(a + 0.35) + 0.14 * Math.sin(0.55 * k * x - 2 * phase + 1.1));
          twist.setFromAxisAngle(axis, roll); orientation.multiply(twist);
          matrix.compose(position, orientation, unitScale);
          meshes[membership[i]].setMatrixAt(instanceIndices[i], matrix);
          previousTangent.copy(tangent);
        }
        meshes.forEach(mesh => { mesh.instanceMatrix.needsUpdate = true; });
      }
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
      target.samples = mobile ? 2 : 4;
      composer = new EffectComposer(renderer, target);
      // SSAOPass multiplies occlusion into an existing color buffer; it does
      // not draw the scene's beauty pass. Always populate that buffer first.
      renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);
      // AO uses actual depth and normals. Alpha output uses a normal render pass
      // because the stock AO/bloom compositors do not preserve canvas alpha.
      if (opacity === 1 && !mobile) {
        ssao = new SSAOPass(scene, camera, 1, 1);
        ssao.kernelRadius = 5; ssao.minDistance = 0.001; ssao.maxDistance = 0.045;
        composer.addPass(ssao);
      }
      if (opacity === 1) {
        bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.055, 0.15, 1.5);
        composer.addPass(bloom);
      }
      output = new OutputPass(); composer.addPass(output);
      render = () => { if (!disposed && !broken && !document.hidden && inView) { pose(); composer.render(); } };
      function resize() {
        if (disposed || broken) return;
        width = Math.max(1, element.clientWidth); sectionHeight = width < 640 ? 240 : 400;
        canvas.style.height = `${sectionHeight}px`;
        renderer.setPixelRatio(dpr); renderer.setSize(width, sectionHeight, false);
        composer.setPixelRatio(dpr); composer.setSize(width, sectionHeight);
        camera.aspect = width / sectionHeight;
        // Framing changes only on container resize, never during the animation.
        // Crop the ends beyond both edges; preserve generous vertical margins.
        const distance = camera.position.length();
        const halfHeight = (radial + amplitude + 0.45) * 1.15;
        // Wide displays extend the path instead of distorting the physical plates.
        const requiredLength = 2 * halfHeight * camera.aspect * (1 + radial / Math.max(1, distance)) * 1.16;
        spacing = Math.max(minimumSpacing, requiredLength / (count - 1));
        length = (count - 1) * spacing; k = TAU * frequency / length;
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfHeight / Math.max(1, distance)));
        camera.updateProjectionMatrix();
        // SSAO caches these matrices in setSize; refresh after camera framing.
        if (ssao) ssao.setSize(Math.round(width * dpr), Math.round(sectionHeight * dpr));
        render();
      }
      function tick(now) {
        frame = 0;
        if (!canRun()) return;
        const delta = last === null ? 0 : (now - last) / 1000; last = now;
        time += Math.min(delta, 0.05) * live.speed; render();
        if (delta > 0) { frameSum += delta; frameCount++; }
        if (frameCount >= 120) {
          const average = frameSum / frameCount;
          const next = average > 0.022 ? Math.max(0.7, dpr - 0.15) : average < 0.017 ? Math.min(maxDpr, dpr + 0.05) : dpr;
          frameSum = 0; frameCount = 0;
          if (Math.abs(next - dpr) > 0.01) { dpr = next; resize(); }
        }
        start();
      }
      function canRun() { return !disposed && !broken && inView && !document.hidden && !live.paused && live.speed !== 0 && !(respectReducedMotion && motion.matches); }
      start = () => { if (!frame && canRun()) frame = requestAnimationFrame(tick); };
      controls.current = next => {
        Object.assign(live, next);
        materials.forEach((mat, i) => { mat.envMapIntensity = Math.max(0, live.reflection);
          mat.transmission = clamp(live.transmission * recipes[i].transmission, 0, 0.9); mat.needsUpdate = true; });
        stop(); render(); start();
      };
      resizeObserver = new ResizeObserver(resize); resizeObserver.observe(element);
      intersectionObserver = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting; stop(); if (inView) { render(); start(); }
      }, { threshold: 0 }); intersectionObserver.observe(element);
      document.addEventListener('visibilitychange', visibility); motion.addEventListener('change', reduced);
      resize();
      callbacks.current.onReady?.({ renderer, scene, camera, effectiveSpacing: spacing });
    } catch (cause) { fail(cause instanceof Error ? cause.message : 'Unable to create the ribbon.'); }
    return () => {
      disposed = true; stop(); controls.current = null;
      resizeObserver?.disconnect(); intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', visibility); motion.removeEventListener('change', reduced);
      canvas?.removeEventListener('webglcontextlost', lost); canvas?.removeEventListener('webglcontextrestored', restored);
      meshes.forEach(mesh => mesh.dispose()); materials.forEach(mat => mat.dispose()); geometry?.dispose(); environment?.dispose();
      ssao?.dispose(); renderPass?.dispose(); bloom?.dispose(); output?.dispose(); composer?.dispose();
      renderer?.dispose(); renderer?.forceContextLoss(); canvas?.remove();
    };
  }, [count, height, depth, thickness, bevelRadius, panelSpacing, amplitude, frequency, opacity,
    palette.background, palette.shadow, palette.emerald, palette.metallic, palette.turquoise, palette.aqua, palette.mint,
    cameraPosition[0], cameraPosition[1], cameraPosition[2], respectReducedMotion, revision]);
  useEffect(() => { controls.current?.({ speed: animationSpeed, paused, twist: twistIntensity,
    reflection: reflectionIntensity, transmission: transparency });
  }, [animationSpeed, paused, twistIntensity, reflectionIntensity, transparency]);
  return React.createElement('div', { ref: host, className, style: {
    width: '100%', minHeight: 240, overflow: 'clip', background: 'transparent', ...style,
  } }, error ? React.createElement('p', { role: 'alert', style: { color: '#A2FFED', background: '#0C0E0D', margin: 0, padding: 24, font: '16px/1.6 system-ui' } }, error) : null);
}
export default KineticRibbon;
