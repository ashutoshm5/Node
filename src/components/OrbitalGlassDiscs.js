import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const NODE_COLORS = Object.freeze({
  shadow: '#001A18', emerald: '#063B35', turquoise: '#00C9AD',
  aqua: '#47F5D8', highlight: '#B5FFF3',
});
const DEFAULT_TILT = [0.40, -0.48, -0.24];
const clamp = THREE.MathUtils.clamp;

// Closed surface of revolution: convex optical faces and a rounded outer edge.
// The maximum diameter and thickness remain exact, including the bevel.
function makeLens(diameter, thickness, bevelRadius, segments) {
  const radius = diameter / 2;
  const bevel = Math.min(bevelRadius, thickness * 0.44, radius * 0.2);
  const faceRadius = radius - bevel;
  const half = thickness / 2;
  const crown = Math.min(thickness * 0.083333, bevel * 0.3);
  const rimHalf = half - crown;
  const points = [];
  for (let j = 0; j <= 24; j++) {
    const u = j / 24;
    points.push(new THREE.Vector2(faceRadius * u, -half + crown * u * u));
  }
  for (let j = 1; j <= 24; j++) {
    const a = -Math.PI / 2 + Math.PI * j / 24;
    points.push(new THREE.Vector2(faceRadius + bevel * Math.cos(a), rimHalf * Math.sin(a)));
  }
  for (let j = 23; j >= 0; j--) {
    const u = j / 24;
    points.push(new THREE.Vector2(faceRadius * u, half - crown * u * u));
  }
  const geometry = new THREE.LatheGeometry(points, segments);
  geometry.rotateX(Math.PI / 2);
  // A very restrained, physical-position tint gradient; it rotates with the lens.
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getY(i)) / radius;
    colors[i * 3] = 0.76 + 0.24 * r;
    colors[i * 3 + 1] = 0.94 + 0.06 * r;
    colors[i * 3 + 2] = 0.90 + 0.10 * r;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function studioEnvironment(renderer, colors) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(colors.shadow).multiplyScalar(0.12);
  const resources = [];
  const panel = (position, width, height, color, energy) => {
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(energy), side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
    resources.push(geometry, material);
  };
  panel([-3.5, 4, 4], 3.2, 5, colors.highlight, 5);
  panel([4.5, 0.5, 2], 1.4, 5, colors.turquoise, 4);
  panel([-2, -3, 1], 3.5, 0.8, colors.aqua, 2.8);
  panel([1, 3, -4], 4, 2, colors.emerald, 2);
  panel([0, -0.5, -5], 2, 4, colors.turquoise, 1.1);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.045, 0.1, 30);
  generator.dispose();
  resources.forEach(resource => resource.dispose());
  return target;
}

// Small highlight-only optical diffusion. Keeps the original alpha channel,
// with a tiny bloom alpha fringe for compositing on arbitrary website grounds.
const bloomShader = {
  uniforms: { tDiffuse: { value: null }, texel: { value: new THREE.Vector2() }, strength: { value: 0.055 } },
  vertexShader: `varying vec2 vUv;
    void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 texel;uniform float strength;varying vec2 vUv;
    vec3 bright(vec2 p){vec3 c=texture2D(tDiffuse,p).rgb;float l=max(max(c.r,c.g),c.b);
      return c*max(l-1.25,0.)/max(l,.0001);}
    void main(){vec4 base=texture2D(tDiffuse,vUv);vec3 b=vec3(0.);
      b+=bright(vUv+texel*vec2(2.,0.));b+=bright(vUv-texel*vec2(2.,0.));
      b+=bright(vUv+texel*vec2(0.,2.));b+=bright(vUv-texel*vec2(0.,2.));
      b+=bright(vUv+texel*vec2(1.5,1.5));b+=bright(vUv-texel*vec2(1.5,1.5));
      b+=bright(vUv+texel*vec2(-1.5,1.5));b+=bright(vUv-texel*vec2(-1.5,1.5));
      b*=strength/8.;float a=max(base.a,clamp(max(max(b.r,b.g),b.b),0.,1.));
      gl_FragColor=vec4(base.rgb+b,a);}`,
};

/**
 * A genuine 3D optical-glass kinetic sculpture, without visible interface chrome.
 * Angles are radians. rotationSpeed is a multiplier: 1 = 2.75 s visual repeat.
 * A symmetrical lens repeats visually after a half turn, not a full revolution.
 * phaseOffset defaults to PI / count for one seamless wave around the ring.
 */
export function OrbitalGlassDiscs({
  discCount = 10, discDiameter = 1, discThickness = 0.06, bevelRadius = 0.025,
  orbitalRadius = 1.65, rotationSpeed = 1, phaseOffset,
  formationTilt = DEFAULT_TILT, glassTransparency = 0.85,
  reflectionIntensity = 1.15, iridescence = 0.35, materialColors = NODE_COLORS,
  backgroundTransparency = false, paused = false, respectReducedMotion = true,
  className, style, onReady, onError,
}) {
  const host = useRef(null);
  const runtime = useRef(null);
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };
  const [error, setError] = useState('');
  const [restore, setRestore] = useState(0);
  const colors = { ...NODE_COLORS, ...materialColors };
  const count = clamp(Math.round(Number(discCount) || 10), 1, 100);
  const diameter = Math.max(0.05, Number(discDiameter) || 1);
  const thickness = clamp(Number(discThickness) || 0.06, 0.002, diameter * 0.3);
  const radius = Math.max(diameter / 2, Number(orbitalRadius) || 1.65);

  useEffect(() => {
    const element = host.current;
    let renderer, composer, environment, geometry, material, observer;
    let renderPass, bloomPass, outputPass, canvas;
    let raf = 0, disposed = false, contextLost = false, failed = false;
    let previous = null, elapsed = 0, sampleMs = 0, samples = 0;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(pointer: coarse)').matches;
    const maxDpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
    let dpr = maxDpr;
    const state = {
      speed: rotationSpeed, paused, reduced: respectReducedMotion && media.matches,
      phase: phaseOffset ?? Math.PI / count, tilt: formationTilt,
      transmission: glassTransparency, reflection: reflectionIntensity, iridescence,
    };
    const report = (message) => {
      failed = true;
      cancelAnimationFrame(raf);
      setError(message);
      callbacks.current.onError?.(new Error(message));
    };
    let render = () => {}, schedule = () => {};
    const visibility = () => { cancelAnimationFrame(raf); raf = 0; previous = null; schedule(); };
    const reduced = () => { state.reduced = respectReducedMotion && media.matches; visibility(); render(); };
    const lost = event => { event.preventDefault(); contextLost = true; cancelAnimationFrame(raf); setError('Graphics context interrupted. Waiting for recovery.'); };
    const restored = () => { if (!disposed) setRestore(value => value + 1); };

    try {
      setError('');
      canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', {
        alpha: backgroundTransparency, antialias: true, powerPreference: 'high-performance',
        premultipliedAlpha: false,
      });
      if (!context) throw new Error('This animation needs a browser with WebGL 2 enabled.');
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: backgroundTransparency,
        antialias: true, premultipliedAlpha: false });
      renderer.setClearColor(0x000000, backgroundTransparency ? 0 : 1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
        console.error('OrbitalGlassDiscs shader error', gl.getProgramInfoLog(program),
          gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment));
        report('The graphics driver could not compile the glass shader.');
      };
      canvas.style.cssText = 'display:block;width:100%;height:100%;';
      canvas.setAttribute('aria-label', `${count} frosted mint glass discs rotating in a cascading orbital formation`);
      canvas.setAttribute('role', 'img');
      element.appendChild(canvas);
      canvas.addEventListener('webglcontextlost', lost);
      canvas.addEventListener('webglcontextrestored', restored);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      environment = studioEnvironment(renderer, colors);
      scene.environment = environment.texture;
      geometry = makeLens(diameter, thickness, bevelRadius, mobile ? 96 : 160);
      material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(colors.aqua).lerp(new THREE.Color(colors.highlight), 0.45),
        vertexColors: true, transmission: clamp(state.transmission, 0, 1),
        roughness: 0.34, metalness: 0.0, ior: 1.5, thickness,
        attenuationColor: new THREE.Color(colors.turquoise), attenuationDistance: thickness * 5,
        clearcoat: 1, clearcoatRoughness: 0.045, iridescence: clamp(state.iridescence, 0, 1),
        iridescenceIOR: 1.3, iridescenceThicknessRange: [100, 260],
        envMapIntensity: Math.max(0, state.reflection), side: THREE.FrontSide,
      });
      // Glassmorphism in actual 3D: frosted transmission over broad faces,
      // graduating into a polished bevel. No extra shell or artificial outline.
      material.onBeforeCompile = shader => {
        shader.uniforms.lensRadius = { value: diameter / 2 };
        shader.vertexShader = 'varying vec3 vLensPosition;\n' + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvLensPosition = position;');
        shader.fragmentShader = 'varying vec3 vLensPosition;\nuniform float lensRadius;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          float polishedEdge = smoothstep(0.88, 0.985, length(vLensPosition.xy) / lensRadius);
          roughnessFactor = mix(roughnessFactor, 0.085, polishedEdge);`);
      };
      material.customProgramCacheKey = () => 'orbital-frosted-glass-v1';
      const formation = new THREE.Group();
      scene.add(formation);
      const pivots = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI / 2 + i * Math.PI * 2 / count;
        const placement = new THREE.Group();
        placement.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0);
        placement.rotation.z = angle;
        const pivot = new THREE.Group();
        pivot.add(new THREE.Mesh(geometry, material));
        placement.add(pivot);
        formation.add(placement);
        pivots.push(pivot);
      }
      const light = (color, intensity, position) => {
        const source = new THREE.DirectionalLight(color, intensity);
        source.position.set(...position); scene.add(source);
      };
      light(colors.highlight, 2.4, [-4, 5, 5]);
      light(colors.turquoise, 1.7, [4, 1, 2]);
      light(colors.emerald, 0.6, [-3, -2, 1]);
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
      target.samples = mobile ? 2 : 4;
      composer = new EffectComposer(renderer, target);
      renderPass = new RenderPass(scene, camera);
      bloomPass = new ShaderPass(bloomShader);
      outputPass = new OutputPass();
      composer.addPass(renderPass); composer.addPass(bloomPass); composer.addPass(outputPass);

      const pose = () => {
        formation.rotation.set(...state.tilt);
        for (let i = 0; i < count; i++) {
          pivots[i].rotation.x = elapsed * Math.PI / 2.75 + i * state.phase + 0.28;
        }
      };
      render = () => {
        if (disposed || contextLost || failed || document.hidden) return;
        pose(); composer.render();
      };
      const resize = () => {
        if (disposed || contextLost) return;
        const width = Math.max(1, element.clientWidth), height = Math.max(1, element.clientHeight);
        const aspect = width / height;
        camera.aspect = aspect;
        // Fit a bounding sphere, including the full disc sweep, with breathing room.
        const extent = radius + Math.hypot(diameter / 2, thickness / 2);
        const vertical = THREE.MathUtils.degToRad(camera.fov / 2);
        const limitingAngle = Math.min(vertical, Math.atan(Math.tan(vertical) * aspect));
        camera.position.set(0, 0, extent * 1.18 / Math.sin(limitingAngle));
        camera.far = camera.position.z + extent * 4;
        camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
        renderer.setPixelRatio(dpr); renderer.setSize(width, height, false);
        composer.setPixelRatio(dpr); composer.setSize(width, height);
        bloomPass.uniforms.texel.value.set(1 / (width * dpr), 1 / (height * dpr));
        render();
      };
      const tick = timestamp => {
        raf = 0;
        if (disposed || contextLost || failed || document.hidden || state.paused || state.reduced || state.speed === 0) return;
        const raw = previous === null ? 1 / 60 : (timestamp - previous) / 1000;
        previous = timestamp;
        elapsed += Math.min(raw, 0.05) * state.speed;
        render();
        sampleMs += raw * 1000; samples++;
        if (samples >= 120) {
          const average = sampleMs / samples;
          const next = average > 21 ? Math.max(0.75, dpr - 0.2)
            : average < 17.2 ? Math.min(maxDpr, dpr + 0.05) : dpr;
          sampleMs = 0; samples = 0;
          if (Math.abs(next - dpr) > 0.01) { dpr = next; resize(); }
        }
        schedule();
      };
      schedule = () => {
        if (!raf && !disposed && !contextLost && !failed && !document.hidden && !state.paused && !state.reduced && state.speed !== 0) {
          raf = requestAnimationFrame(tick);
        }
      };
      runtime.current = {
        update(next) {
          Object.assign(state, next);
          material.transmission = clamp(state.transmission, 0, 1);
          material.envMapIntensity = Math.max(0, state.reflection);
          material.iridescence = clamp(state.iridescence, 0, 1);
          // Recompile when a feature changes between enabled and disabled.
          material.needsUpdate = true;
          cancelAnimationFrame(raf); raf = 0; previous = null;
          render(); schedule();
        },
      };
      observer = new ResizeObserver(resize); observer.observe(element);
      document.addEventListener('visibilitychange', visibility);
      media.addEventListener('change', reduced);
      resize(); schedule();
      if (!failed) callbacks.current.onReady?.({ renderer, scene, camera });
    } catch (cause) {
      report(cause instanceof Error ? cause.message : 'Unable to initialize the 3D scene.');
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(raf); observer?.disconnect(); runtime.current = null;
      document.removeEventListener('visibilitychange', visibility);
      media.removeEventListener('change', reduced);
      canvas?.removeEventListener('webglcontextlost', lost);
      canvas?.removeEventListener('webglcontextrestored', restored);
      geometry?.dispose(); material?.dispose(); environment?.dispose();
      renderPass?.dispose(); bloomPass?.dispose(); outputPass?.dispose(); composer?.dispose();
      renderer?.dispose(); renderer?.forceContextLoss(); canvas?.remove();
    };
  }, [count, diameter, thickness, radius, bevelRadius, backgroundTransparency,
    colors.shadow, colors.emerald, colors.turquoise, colors.aqua, colors.highlight, respectReducedMotion, restore]);

  useEffect(() => {
    runtime.current?.update({ speed: Number.isFinite(rotationSpeed) ? rotationSpeed : 1,
      paused, phase: phaseOffset ?? Math.PI / count, tilt: formationTilt,
      transmission: glassTransparency, reflection: reflectionIntensity, iridescence });
  }, [rotationSpeed, paused, phaseOffset, count, formationTilt[0], formationTilt[1], formationTilt[2],
    glassTransparency, reflectionIntensity, iridescence]);

  return React.createElement('div', {
    ref: host, className,
    style: { width: '100%', height: '100%', minHeight: 240, overflow: 'clip',
      background: backgroundTransparency ? 'transparent' : '#000', ...style },
  }, error ? React.createElement('p', { role: 'alert', style: {
    color: '#B5FFF3', background: '#001A18', padding: 24, margin: 0,
    font: '16px/1.6 system-ui, sans-serif',
  } }, error) : null);
}

export default OrbitalGlassDiscs;
