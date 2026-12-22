import { orbPointColor, orbAquaGLSL } from "./orbTheme";
import { useEffect, useRef, useState } from "react";
import { introBadges } from "./introBadges";
import "./intro.css";

const vertexShaderSource = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform highp int layer;
uniform float rowCount;
uniform float spin;
uniform float zoom;
uniform vec2 aim;
out float crossSection;
out float depth;
out float colorPhase;
out float strandWeight;
out float studioLight;

const float pi = 3.14159265;
const float segments = 240.;
const int slots = 44;
float latitudeAt(float row) {
  return ((row + 0.5) / rowCount - 0.5) * pi;
}
float pointCount(float row) {
  return max(4., floor(float(slots) * cos(latitudeAt(row)) + 0.5));
}
float offsetAt(float row) {
  return 0.5 * mod(row, 2.) + 0.16 * sin(row * 1.7);
}

vec3 pointOnWave(float longitude, float latitude) {
  float envelope = cos(latitude);
  float travel = longitude - time * 0.20;
  float bend = 0.23 * sin(2. * travel + 2.8 * latitude)
             + 0.105 * sin(3. * longitude - 3.5 * latitude + time * 0.27);
  float yAngle = latitude + envelope * bend;
  float twist = longitude + spin + 0.62 * sin(latitude * 2.0 + time * 0.16);
  vec3 p = vec3(cos(yAngle) * cos(twist), sin(yAngle), cos(yAngle) * sin(twist));
  float tilt = -0.19;
  p.yz = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * p.yz;
  float roll = 0.25;
  p.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p.xy;
  float angle = atan(p.y, p.x);
  float ripple = 0.016 * sin(3. * angle - 0.62 * time)
               + 0.008 * sin(5. * angle + 0.42 * time);
  p.xy *= 1. + ripple * smoothstep(0.55, 1., length(p.xy));
  return p;
}

void main() {
  float row = float(gl_InstanceID);
  float latitude;
  float longitude;
  vec3 p;
  vec2 tangent = vec2(1., 0.);
  float scale = min(resolution.x, resolution.y) * 0.43;
  float side = float(gl_VertexID % 2) * 2. - 1.;
  if (layer == 0) {
    latitude = latitudeAt(row);
    longitude = 2. * pi * float(gl_VertexID / 2) / segments;
    p = pointOnWave(longitude, latitude);
    tangent = pointOnWave(longitude + 0.002, latitude).xy
            - pointOnWave(longitude - 0.002, latitude).xy;
  } else {
    row = float(gl_InstanceID / slots);
    float slot = float(gl_InstanceID % slots);
    float count = pointCount(row);
    if (slot >= count || (layer == 1 && mod(slot + row, 4.) != 0.)) {
      gl_Position = vec4(3., 3., 0., 1.);
      gl_PointSize = 1.;
      return;
    }
    latitude = latitudeAt(row);
    longitude = 2. * pi * (slot + offsetAt(row)) / count;
    p = pointOnWave(longitude, latitude);
    if (layer == 1) {
      float nextRow = row + 1.;
      float nextCount = pointCount(nextRow);
      float neighbor = floor(longitude * nextCount / (2. * pi) - offsetAt(nextRow) + 0.5);
      float nextAngle = (neighbor + offsetAt(nextRow)) * 2. * pi / nextCount;
      vec3 neighborPoint = pointOnWave(nextAngle, latitudeAt(nextRow));
      tangent = neighborPoint.xy - p.xy;
      p = mix(p, neighborPoint, float(gl_VertexID / 2));
    }
  }
  vec2 normal = vec2(-tangent.y, tangent.x) / max(length(tangent), 0.000001);
  float halfWidth = max(1.3, scale * 0.008);
  vec2 position = (p.xy - aim) * scale * zoom;
  if (layer != 2) position += normal * side * halfWidth * sqrt(zoom);
  gl_Position = vec4(2. * position / resolution, 0., 1.);
  gl_PointSize = sqrt(zoom) * max(3.6, scale * 0.032) * mix(0.62, 1.15, smoothstep(-0.65, 0.85, p.z));
  crossSection = side;
  depth = smoothstep(-0.65, 0.85, p.z);
  studioLight = 0.76 + 0.24 * max(0., dot(normalize(p), vec3(-0.43, 0.62, 0.65)));
  strandWeight = 0.84 + 0.16 * cos(4. * latitude + longitude);
  colorPhase = sin(2. * longitude + 3.2 * latitude - time * 0.73
                   + 0.75 * sin(longitude - 2. * latitude));
}`;

const fragmentShaderSource = `#version 300 es
precision highp float;
uniform highp int layer;
in float crossSection;
in float depth;
in float colorPhase;
in float strandWeight;
in float studioLight;
out vec4 pixel;

const vec3 aqua = ${orbAquaGLSL};
const vec3 white = vec3(0.98, 1., 1.);

void main() {
  float d = abs(crossSection);
  if (layer == 2) d = length(gl_PointCoord * 2. - 1.);
  float coreWidth = layer == 2 ? 0.31 : 0.23;
  float aa = clamp(fwidth(d) * 0.5, 0.008, 0.45);
  float core = 1. - smoothstep(coreWidth - aa, coreWidth + aa, d);
  float glow = exp(-5. * d * d) * (1. - smoothstep(0.72, 1., d));
  vec3 color = mix(aqua, white, smoothstep(-0.97, -0.30, colorPhase));
  float intensity = mix(0.035, 1., depth) * strandWeight * studioLight;
  float brightness = layer == 2 ? 1.32 : (layer == 1 ? 0.19 : 0.59);
  pixel = vec4(color * intensity * brightness * (core + 0.24 * glow), 1.);
}`;

const ROWS = 72;
const SLOTS_PER_ROW = 44;
const TAU = 2 * Math.PI;
const SHOT = {
  groupMove: 2.65,
  groupArrival: 3.36,
  wide: 4.6,
  end: 6.1,
  magnification: 9.5,
} as const;

function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * t * (10 + t * (-15 + 6 * t));
}

export default function IntroExperience({ onReveal, onComplete }: { onReveal: () => void; onComplete: () => void }) {
  const [exiting, setExiting] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flatCanvasRef = useRef<HTMLCanvasElement>(null);
  const badgeLayerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLOutputElement>(null);
  const exitTimerRef = useRef(0);
  const exitStartedRef = useRef(false);

  function triggerExit() {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setExiting(true);
    onReveal();
    exitTimerRef.current = window.setTimeout(onComplete, 760);
  }

  useEffect(() => {
    const main = overlayRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const flatCanvas = flatCanvasRef.current!;
    const badgeLayer = badgeLayerRef.current!;
    const logo = logoRef.current!;
    const status = statusRef.current!;

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
    } catch {
      gl = null;
    }

    let finished = false;
    let program: WebGLProgram | null = null;
    let resolution: WebGLUniformLocation | null = null;
    let time: WebGLUniformLocation | null = null;
    let layer: WebGLUniformLocation | null = null;
    let zoomUniform: WebGLUniformLocation | null = null;
    let spinUniform: WebGLUniformLocation | null = null;
    let aimUniform: WebGLUniformLocation | null = null;

    let clock = 0;
    let zoom = 1;
    let spin = 0;
    let aimX = 0;
    let aimY = 0;
    let frame = 0;
    let lastTime = 0;
    let elapsed = 1.2;
    let useFlat = false;
    let flat: CanvasRenderingContext2D | null = null;
    let revealTimer = 0;

    function syncLogoMetrics() {
      const w = main.clientWidth;
      const h = main.clientHeight;
      if (!w || !h) return;
      const logoW = Math.min(w * 0.64, h * 1.05, 840);
      const dotDiameter = logoW * (14.92676 / 272);
      const orbDiameter = Math.max(1, Math.min(w, h) * 0.86);
      stage.style.setProperty("--final-scale", (dotDiameter / orbDiameter).toFixed(6));
      main.style.setProperty("--logo-w", `${logoW.toFixed(2)}px`);
    }

    function finishMorph() {
      if (finished) return;
      finished = true;
      stage.classList.add("finished");
      logo.classList.add("reveal");
      cancelAnimationFrame(frame);
      revealTimer = window.setTimeout(
        triggerExit,
        reducedMotion.matches ? 0 : 2450,
      );
    }

    function useCanvasRenderer() {
      if (!flat) {
        flat = flatCanvas.getContext("2d", { alpha: false });
        if (!flat) {
          status.textContent = "This browser could not open a drawing surface for the orb.";
          return;
        }
      }
      useFlat = true;
      canvas.hidden = true;
      flatCanvas.hidden = false;
      status.textContent = "";
      refresh();
    }

    function project(longitude: number, latitude: number) {
      const bend =
        0.23 * Math.sin(2 * (longitude - elapsed * 0.2) + 2.8 * latitude) +
        0.105 * Math.sin(3 * longitude - 3.5 * latitude + elapsed * 0.27);
      const angle = latitude + Math.cos(latitude) * bend;
      const twist = longitude + spin + 0.62 * Math.sin(2 * latitude + elapsed * 0.16);
      const x = Math.cos(angle) * Math.cos(twist);
      const y = Math.sin(angle);
      const z = Math.cos(angle) * Math.sin(twist);
      const tiltedY = y * Math.cos(-0.19) - z * Math.sin(-0.19);
      const depth = y * Math.sin(-0.19) + z * Math.cos(-0.19);
      const px = x * Math.cos(0.25) - tiltedY * Math.sin(0.25);
      const py = x * Math.sin(0.25) + tiltedY * Math.cos(0.25);
      const azimuth = Math.atan2(py, px);
      const rim = Math.max(0, Math.min(1, (Math.hypot(px, py) - 0.55) / 0.45));
      const ripple =
        1 +
        rim *
          rim *
          (3 - 2 * rim) *
          (0.016 * Math.sin(3 * azimuth - 0.62 * elapsed) +
            0.008 * Math.sin(5 * azimuth + 0.42 * elapsed));
      const phase = Math.sin(
        2 * longitude + 3.2 * latitude - elapsed * 0.73 + 0.75 * Math.sin(longitude - 2 * latitude),
      );
      const gradient = Math.max(0, Math.min(1, (phase + 0.97) / 0.67));
      const blend = gradient * gradient * (3 - 2 * gradient);
      const facing = Math.max(0, Math.min(1, (depth + 0.65) / 1.5));
      const studioLight = 0.76 + 0.24 * Math.max(0, -0.43 * px + 0.62 * py + 0.65 * depth);
      return {
        x: px * ripple,
        y: -py * ripple,
        depth,
        blend,
        strength: (0.035 + 0.965 * facing * facing * (3 - 2 * facing)) * studioLight,
        color: orbPointColor(blend),
      };
    }

    function drawCanvas(width: number, height: number) {
      if (!flat) return;
      const radius = Math.min(width, height) * 0.43;
      flat.setTransform(1, 0, 0, 1, 0, 0);
      flat.globalAlpha = 1;
      flat.fillStyle = "#000";
      flat.fillRect(0, 0, width, height);
      flat.setTransform(
        radius * zoom,
        0,
        0,
        radius * zoom,
        width / 2 - radius * zoom * aimX,
        height / 2 - radius * zoom * aimY,
      );
      flat.lineWidth = Math.max(0.0028, 0.65 / radius) / Math.sqrt(zoom);
      flat.lineCap = "round";
      let previous: ReturnType<typeof project>[] = [];
      for (let row = 0; row < ROWS; row++) {
        const latitude = ((row + 0.5) / ROWS - 0.5) * Math.PI;
        const count = Math.max(4, Math.round(SLOTS_PER_ROW * Math.cos(latitude)));
        const offset = (row % 2) * 0.5 + 0.16 * Math.sin(row * 1.7);
        const points = Array.from({ length: count }, (_, i) =>
          project((TAU * (i + offset)) / count, latitude),
        );
        for (let i = 0; i < count; i++) {
          const point = points[i];
          const next = points[(i + 1) % count];
          const mid = project((TAU * (i + offset + 0.5)) / count, latitude);
          flat.strokeStyle = point.color;
          flat.globalAlpha = 0.6 * point.strength;
          flat.beginPath();
          flat.moveTo(point.x, point.y);
          flat.quadraticCurveTo(
            2 * mid.x - (point.x + next.x) / 2,
            2 * mid.y - (point.y + next.y) / 2,
            next.x,
            next.y,
          );
          flat.stroke();
          if (row && (row + i) % 4 === 0) {
            const neighbor = previous[Math.round((i * previous.length) / count) % previous.length];
            flat.globalAlpha = 0.19 * point.strength;
            flat.beginPath();
            flat.moveTo(point.x, point.y);
            flat.lineTo(neighbor.x, neighbor.y);
            flat.stroke();
          }
          flat.globalAlpha = point.strength;
          flat.fillStyle = point.color;
          flat.beginPath();
          flat.arc(
            point.x,
            point.y,
            Math.max(0.55 / radius, 0.0055 * (0.6 + point.strength * 0.55)) / Math.sqrt(zoom),
            0,
            TAU,
          );
          flat.fill();
        }
        previous = points;
      }
    }

    interface PillSpec {
      accent: boolean;
      label: string;
      icon: string;
      variant: "teal" | "gray";
      pillWidth: number;
      iconSize: number;
    }

    const pillSpecs: ReadonlyArray<PillSpec> = [
      {
        accent: true,
        label: "Community",
        icon: "/assets/026f1f9271e2aa9c.png",
        variant: "teal",
        pillWidth: 685.58,
        iconSize: 73,
      },
      {
        accent: false,
        label: "Product",
        icon: "/assets/6dff1cce86278a40.png",
        variant: "gray",
        pillWidth: 570,
        iconSize: 71,
      },
      {
        accent: true,
        label: "Networking",
        icon: "/assets/5f898a435a83aed8.png",
        variant: "teal",
        pillWidth: 685.58,
        iconSize: 71,
      },
    ];

    const em = (px: number) => `${px / 10}em`;

    function buildPillElement(spec: PillSpec): { el: HTMLElement; iconImg: HTMLImageElement; designWidth: number } {
      const isTeal = spec.variant === "teal";
      const outer = document.createElement("div");
      outer.className = `inline-flex shrink-0 items-center justify-center rounded-full border-solid border-[#ffffff61]`;
      outer.style.borderWidth = em(isTeal ? 1.66 : 1);
      outer.style.padding = `${em(26.6)} ${em(31.4)}`;

      const pill = document.createElement("span");
      pill.className = isTeal
        ? "flex items-center rounded-full bg-gradient-to-b from-[#005449f5] to-[#00f4d4f5] to-[99.99%]"
        : "flex items-center rounded-full bg-gradient-to-b from-[#9b9b9bf5] to-[#fffffff5] to-[84.787%]";
      pill.style.width = em(spec.pillWidth);
      pill.style.height = em(192.56);
      pill.style.paddingLeft = em(28);

      const circle = document.createElement("span");
      circle.className = isTeal
        ? "flex shrink-0 items-center justify-center rounded-full bg-[#00c5ab] border-[#ffffff61] border-solid shadow-[0_0.4em_0.92em_0_#00000040]"
        : "flex shrink-0 items-center justify-center rounded-full bg-[#434343] shadow-[0_0.4em_1.08em_0_#000000a3]";
      circle.style.width = em(142.177);
      circle.style.height = em(144);
      if (isTeal) circle.style.borderWidth = em(1.513);

      const iconWrap = document.createElement("span");
      iconWrap.style.width = em(spec.iconSize);
      iconWrap.style.height = em(spec.iconSize);

      const iconImg = new Image();
      iconImg.src = spec.icon;
      iconImg.alt = "";
      iconImg.className = "block size-full object-contain pointer-events-none";

      const textSpan = document.createElement("span");
      textSpan.className = `flex-1 whitespace-nowrap text-center not-italic leading-[1.06] ${isTeal ? "text-white" : "text-black"}`;
      textSpan.style.fontFamily = "'Google Sans', sans-serif";
      textSpan.style.fontWeight = "400";
      textSpan.style.fontSize = em(79.096);
      textSpan.style.paddingRight = em(12);
      textSpan.textContent = spec.label;

      iconWrap.append(iconImg);
      circle.append(iconWrap);
      pill.append(circle, textSpan);
      outer.append(pill);

      return { el: outer, iconImg, designWidth: spec.pillWidth + 62.8 };
    }

    badgeLayer.replaceChildren();
    const decodeTargets: HTMLImageElement[] = [];
    const badges = introBadges.map(([accent, src], index) => {
      if (index < pillSpecs.length) {
        const { el, iconImg, designWidth } = buildPillElement(pillSpecs[index]);
        badgeLayer.append(el);
        decodeTargets.push(iconImg);
        return { accent: pillSpecs[index].accent, image: el, designWidth };
      }
      const image = new Image();
      image.src = src;
      image.alt = "";
      badgeLayer.append(image);
      decodeTargets.push(image);
      return { accent, image, designWidth: 0 };
    });

    interface Stop {
      badge: { accent: boolean; image: HTMLElement; designWidth: number };
      target: readonly [number, number];
      show?: number;
      hide?: number;
      longitude?: number;
      latitude?: number;
      row?: number;
      slot?: number;
    }

    const stops: Stop[] = [
      { badge: badges[0], target: [-0.26, 0.1], show: 0.15, hide: 0.8 },
      { badge: badges[1], target: [0.04, 0.02], show: 0.98, hide: 1.63 },
      { badge: badges[2], target: [0.31, 0.23], show: 1.8, hide: 2.45 },
    ];
    const revealTime = 0.15;
    const moveLead = 0.09;
    const group: Stop[] = [
      { badge: badges[3], target: [-0.25, -0.16] },
      { badge: badges[4], target: [0.09, 0.25] },
      { badge: badges[5], target: [0.34, -0.12] },
    ];
    const copyTargets: ReadonlyArray<readonly [number, number]> = [
      [0.36, 0.3],
      [-0.35, -0.39],
      [-0.4, 0.2],
    ];
    const copies: Stop[] = group.map(({ badge }, i) => {
      const image = badge.image.cloneNode(false) as HTMLElement;
      badgeLayer.append(image);
      return { badge: { accent: badge.accent, image, designWidth: badge.designWidth }, target: copyTargets[i] };
    });
    const allStops: Stop[] = [...stops, ...group, ...copies];

    for (const stop of allStops) {
      elapsed = 1.2 + ((stop.show ?? SHOT.groupArrival) + 0.4) * 0.12;
      let nearest = Infinity;
      for (let row = 0; row < ROWS; row++) {
        const latitude = ((row + 0.5) / ROWS - 0.5) * Math.PI;
        const count = Math.max(4, Math.round(SLOTS_PER_ROW * Math.cos(latitude)));
        const offset = 0.5 * (row % 2) + 0.16 * Math.sin(row * 1.7);
        for (let slot = 0; slot < count; slot++) {
          const longitude = (TAU * (slot + offset)) / count;
          const node = project(longitude, latitude);
          if (node.depth < 0.6 || (stop.badge.accent ? node.blend > 0.15 : node.blend < 0.85)) {
            continue;
          }
          if (allStops.some((s) => s.row === row && s.slot === slot)) continue;
          let distance = Math.hypot(node.x - stop.target[0], node.y - stop.target[1]);
          if (copies.includes(stop)) {
            for (const other of allStops.slice(stops.length)) {
              if (other === stop || other.longitude === undefined || other.latitude === undefined) {
                continue;
              }
              const anchor = project(other.longitude, other.latitude);
              const gap = Math.hypot(node.x - anchor.x, (node.y - anchor.y) * 2);
              distance += 4 * Math.max(0, 0.32 - gap);
            }
          }
          if (distance < nearest) {
            nearest = distance;
            Object.assign(stop, { longitude, latitude, row, slot });
          }
        }
      }
    }
    elapsed = 1.2;

    function updateShot(w: number, h: number) {
      const sinceWide = Math.max(0, clock - SHOT.wide);
      const wideDuration = SHOT.end - SHOT.wide;
      const t = Math.min(1, sinceWide / wideDuration);
      const extraWaveTime =
        wideDuration * (t ** 3 - 0.5 * t ** 4) + Math.max(0, sinceWide - wideDuration);
      elapsed = 1.2 + 0.12 * clock + 0.88 * extraWaveTime;
      const travel = Math.min(
        1,
        Math.max(0, (clock - SHOT.groupMove) / (SHOT.wide - SHOT.groupMove)),
      );
      const retreat = travel * travel * (3 - 2 * travel);
      const brake = 0.6;
      const cruise = 0.12;
      const pullbackTurns =
        0.5 * retreat + cruise * (SHOT.wide - SHOT.groupMove) * travel * travel * (travel - 1);
      const spinTime = Math.max(0, Math.min(wideDuration + brake, clock - SHOT.wide));
      const brakeTime = Math.max(0, spinTime - wideDuration);
      spin = TAU * (pullbackTurns + cruise * (spinTime - (brakeTime * brakeTime) / (2 * brake)));

      if (clock < SHOT.wide) {
        const points = allStops.map((stop) => project(stop.longitude!, stop.latitude!));
        let x = points[0].x;
        let y = points[0].y;
        for (let i = 1; i < stops.length; i++) {
          const start = stops[i - 1].hide! + moveLead;
          const mix = ease((clock - start) / (stops[i].show! - start));
          x += (points[i].x - x) * mix;
          y += (points[i].y - y) * mix;
        }
        const cluster = points.slice(stops.length);
        const xs = cluster.map((p) => p.x);
        const ys = cluster.map((p) => p.y);
        const left = Math.min(...xs);
        const right = Math.max(...xs);
        const top = Math.min(...ys);
        const bottom = Math.max(...ys);
        const baseRadius = 0.43 * Math.min(w, h);
        const labelWidth = Math.min(260, w * 0.33, h * 0.42);
        const widen = ease((clock - SHOT.groupMove) / (SHOT.groupArrival - SHOT.groupMove));
        const lensDistance = (1 - retreat) / Math.sqrt(SHOT.magnification) + retreat;
        zoom = 1 / (lensDistance * lensDistance);
        aimX = (x + ((left + right) / 2 - x) * widen) * (1 - retreat);
        aimY = (y + ((top + bottom) / 2 - y) * widen) * (1 - retreat);
        const radius = baseRadius * zoom;
        const groupReveal = ease((widen - 0.36) / 0.3);
        allStops.forEach((stop, i) => {
          const grouped = i >= stops.length;
          const point = points[i];
          const reveal = grouped
            ? groupReveal * ease(point.depth / 0.055)
            : ease((clock - stop.show!) / revealTime) * (1 - ease((clock - stop.hide!) / revealTime));
          const image = stop.badge.image;
          image.style.opacity = String(reveal);
          if (reveal === 0) return;
          const sx = w / 2 + (points[i].x - aimX) * radius;
          const sy = h / 2 + (points[i].y - aimY) * radius;
          if (grouped && image instanceof HTMLImageElement) {
            image.style.width = `${(labelWidth * image.naturalWidth) / 733}px`;
          } else if (!grouped && stop.badge.designWidth > 0) {
            const targetWidth = Math.min(w * 0.67, h * 0.58, 344);
            image.style.fontSize = `${(targetWidth * 10) / stop.badge.designWidth}px`;
          } else {
            image.style.width = `${Math.min(w * 0.67, h * 0.58, 344)}px`;
          }
          const scale = grouped ? Math.pow(zoom / SHOT.magnification, 0.67) : 0.92 + 0.08 * reveal;
          if (!grouped) {
            const insetX = 48 * (1 - reveal);
            const insetY = 41 * (1 - reveal);
            image.style.clipPath =
              reveal < 1 ? `inset(${insetY}% ${insetX}% round 999px)` : "none";
          }
          let surfaceTilt = "";
          if (grouped) {
            const normalLength = Math.max(0.001, Math.hypot(point.x, point.y));
            const nx = point.x / normalLength;
            const ny = point.y / normalLength;
            const flatten = 1 - Math.min(1, point.depth);
            const shear = -flatten * nx * ny;
            surfaceTilt = ` matrix(${[1 - flatten * nx * nx, shear, shear, 1 - flatten * ny * ny, 0, 0].join(",")})`;
          }
          image.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%) scale(${scale})${surfaceTilt}`;
        });
      } else {
        zoom = 1;
        aimX = 0;
        aimY = 0;
        badgeLayer.hidden = true;
      }
      if (clock >= SHOT.end) stage.classList.add("ending");
    }

    function drawWebGL(width: number, height: number) {
      if (!gl || !program) return;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(time, elapsed);
      gl.uniform1f(zoomUniform, zoom);
      gl.uniform1f(spinUniform, spin);
      gl.uniform2f(aimUniform, aimX, -aimY);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(layer, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 482, ROWS);
      gl.uniform1i(layer, 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, (ROWS - 1) * SLOTS_PER_ROW);
      gl.uniform1i(layer, 2);
      gl.drawArraysInstanced(gl.POINTS, 0, 1, ROWS * SLOTS_PER_ROW);
    }

    function draw(now: number) {
      frame = 0;
      if (finished || document.hidden) return;
      const activeCanvas = useFlat ? flatCanvas : canvas;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(activeCanvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(activeCanvas.clientHeight * ratio));
      if (activeCanvas.width !== width || activeCanvas.height !== height) {
        activeCanvas.width = width;
        activeCanvas.height = height;
      }
      if (lastTime) clock += Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      updateShot(activeCanvas.clientWidth, activeCanvas.clientHeight);
      lastTime = now;
      if (useFlat) {
        drawCanvas(width, height);
      } else if (program && gl && !gl.isContextLost()) {
        drawWebGL(width, height);
      }
      if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (!finished && !document.hidden && (useFlat || program)) {
        frame = requestAnimationFrame(draw);
      }
    }

    function compile(ctx: WebGL2RenderingContext, type: number, source: string) {
      const shader = ctx.createShader(type);
      if (!shader) throw new Error("Could not create shader");
      ctx.shaderSource(shader, source);
      ctx.compileShader(shader);
      if (!ctx.getShaderParameter(shader, ctx.COMPILE_STATUS)) {
        const message = ctx.getShaderInfoLog(shader) || "Shader compile error";
        ctx.deleteShader(shader);
        throw new Error(message);
      }
      return shader;
    }

    function initialize() {
      if (!gl) {
        useCanvasRenderer();
        return;
      }
      const shaders: WebGLShader[] = [];
      try {
        shaders.push(compile(gl, gl.VERTEX_SHADER, vertexShaderSource));
        shaders.push(compile(gl, gl.FRAGMENT_SHADER, fragmentShaderSource));
        program = gl.createProgram();
        if (!program) throw new Error("Could not create program");
        for (const shader of shaders) gl.attachShader(program, shader);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program) || "Program link error");
        }
        gl.useProgram(program);
        layer = gl.getUniformLocation(program, "layer");
        gl.uniform1f(gl.getUniformLocation(program, "rowCount"), ROWS);
        gl.clearColor(0, 0, 0, 1);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        resolution = gl.getUniformLocation(program, "resolution");
        time = gl.getUniformLocation(program, "time");
        zoomUniform = gl.getUniformLocation(program, "zoom");
        spinUniform = gl.getUniformLocation(program, "spin");
        aimUniform = gl.getUniformLocation(program, "aim");
        useFlat = false;
        flatCanvas.hidden = true;
        canvas.hidden = false;
        status.textContent = "";
        refresh();
      } catch {
        if (program && gl) gl.deleteProgram(program);
        program = null;
        useCanvasRenderer();
      } finally {
        for (const shader of shaders) gl.deleteShader(shader);
      }
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(frame);
      program = null;
      useCanvasRenderer();
    }

    function onAnimationEnd(event: AnimationEvent) {
      if (event.animationName === "intro-contract") finishMorph();
    }

    function onReducedMotionChange(event: MediaQueryListEvent) {
      if (event.matches) finishMorph();
      else refresh();
    }

    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", initialize);
    stage.addEventListener("animationend", onAnimationEnd);
    reducedMotion.addEventListener("change", onReducedMotionChange);
    document.addEventListener("visibilitychange", refresh);

    const observer = new ResizeObserver(() => {
      syncLogoMetrics();
      refresh();
    });
    observer.observe(main);
    syncLogoMetrics();

    const introDeadline = window.setTimeout(triggerExit, 15000);
    if (reducedMotion.matches) {
      triggerExit();
    } else {
      Promise.all(decodeTargets.map((image) => image.decode()))
        .then(() => {
          if (finished || exitStartedRef.current) return;
          if (gl) initialize();
          else useCanvasRenderer();
        })
        .catch(() => {
          triggerExit();
        });
    }

    return () => {
      finished = true;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      cancelAnimationFrame(frame);
      window.clearTimeout(revealTimer);
      window.clearTimeout(introDeadline);
      window.clearTimeout(exitTimerRef.current);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", initialize);
      stage.removeEventListener("animationend", onAnimationEnd);
      reducedMotion.removeEventListener("change", onReducedMotionChange);
      document.removeEventListener("visibilitychange", refresh);
      if (program && gl && !gl.isContextLost()) {
        gl.deleteProgram(program);
      }
      program = null;
    };
  }, []);

  return (
    <div
      className={`intro-overlay${exiting ? " exiting" : ""}`}
      ref={overlayRef}
      aria-label="NODE intro animation"
    >
      <div
        className="morph"
        ref={stageRef}
        role="img"
        aria-label="Three buttons emerge one by one from the wave orb, beginning with Community, before morphing into the NODE logo."
      >
        <canvas ref={canvasRef} aria-hidden="true" />
        <canvas ref={flatCanvasRef} hidden aria-hidden="true" />
        <div className="node-badges" ref={badgeLayerRef} aria-hidden="true" />
        <output ref={statusRef} aria-live="polite" />
      </div>
      <div className="intro-node-logo" ref={logoRef} role="img" aria-label="NODE logo">
        <svg
          className="node-logo-svg"
          viewBox="0 0 272 89"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          overflow="visible"
          aria-hidden="true"
        >
          <g className="logo-letter logo-n">
            <path d="M55 63.8589V11.8589H67V63.8589H55Z" fill="white" />
            <g filter="url(#filter0_f_592_156)">
              <rect
                x="53.0439"
                y="44.8591"
                width="16.5662"
                height="16.7361"
                fill="url(#paint0_linear_592_156)"
              />
            </g>
            <path
              d="M7.28125 74.9438L7.28125 11.8589L20 22.3589L19.2812 36.8589V74.9438H7.28125Z"
              fill="white"
            />
            <path
              d="M7.5 12.3589L67.0439 59.8589L67.0449 74.8589L9.65343 30.7515L7.5 12.3589Z"
              fill="white"
            />
          </g>
          <g transform="translate(108.82 42.9238)">
            <g className="logo-o-spin">
              <g transform="translate(-108.82 -42.9238)">
                <g mask="url(#o-ring-reveal)">
                  <mask id="stroke0_592_156" fill="white">
                    <path d="M138.348 34.2578C139.626 38.5502 139.953 43.0696 139.306 47.5013C138.659 51.9329 137.053 56.1702 134.601 59.9179C132.149 63.6656 128.909 66.8337 125.108 69.2014C121.306 71.5691 117.034 73.0796 112.589 73.6275C108.144 74.1754 103.633 73.7477 99.3705 72.374C95.1077 71.0004 91.1957 68.7139 87.9069 65.6739C84.6181 62.6338 82.0316 58.9133 80.3277 54.7714C78.6238 50.6296 77.8433 46.1661 78.0407 41.6918L88.6786 42.1611C88.5494 45.089 89.0601 48.0099 90.1752 50.7202C91.2902 53.4305 92.9827 55.8652 95.1348 57.8545C97.287 59.8439 99.8469 61.3401 102.636 62.239C105.426 63.1379 108.378 63.4178 111.287 63.0593C114.195 62.7007 116.991 61.7123 119.479 60.1629C121.966 58.6135 124.086 56.5404 125.691 54.0879C127.295 51.6355 128.346 48.8627 128.769 45.9627C129.193 43.0628 129.068 40.125 128.231 37.3162L138.348 34.2578Z" />
                  </mask>
                  <path
                    d="M138.348 34.2578C139.626 38.5502 139.953 43.0696 139.306 47.5013C138.659 51.9329 137.053 56.1702 134.601 59.9179C132.149 63.6656 128.909 66.8337 125.108 69.2014C121.306 71.5691 117.034 73.0796 112.589 73.6275C108.144 74.1754 103.633 73.7477 99.3705 72.374C95.1077 71.0004 91.1957 68.7139 87.9069 65.6739C84.6181 62.6338 82.0316 58.9133 80.3277 54.7714C78.6238 50.6296 77.8433 46.1661 78.0407 41.6918L88.6786 42.1611C88.5494 45.089 89.0601 48.0099 90.1752 50.7202C91.2902 53.4305 92.9827 55.8652 95.1348 57.8545C97.287 59.8439 99.8469 61.3401 102.636 62.239C105.426 63.1379 108.378 63.4178 111.287 63.0593C114.195 62.7007 116.991 61.7123 119.479 60.1629C121.966 58.6135 124.086 56.5404 125.691 54.0879C127.295 51.6355 128.346 48.8627 128.769 45.9627C129.193 43.0628 129.068 40.125 128.231 37.3162L138.348 34.2578Z"
                    strokeWidth="16.9797"
                    stroke="white"
                    mask="url(#stroke0_592_156)"
                  />
                  <g filter="url(#filter2_f_592_156)">
                    <rect
                      x="88.6045"
                      y="49.1289"
                      width="16.7361"
                      height="16.5662"
                      transform="rotate(33.2118 88.6045 49.1289)"
                      fill="url(#paint2_linear_592_156)"
                    />
                  </g>
                  <mask id="stroke1_592_156" fill="white">
                    <path d="M88.3045 66.0537C85.196 62.8761 84.1651 62.1336 81.8517 57.9444C79.5382 53.7553 78.2325 49.0848 78.0379 44.3032C77.8433 39.5217 78.7652 34.7605 80.7306 30.3972C82.696 26.0339 85.6508 22.1884 89.3608 19.1656C93.0708 16.1429 97.4339 14.0258 102.104 12.9825C106.775 11.9391 111.624 11.998 116.268 13.1545C120.911 14.3111 106.429 14.0337 110.064 17.1458C112.755 19.5507 112.413 17.8366 112.413 17.8366L117.594 24.8979C116.377 22.0122 118.646 22.3599 116.268 20.3234C113.889 18.287 116.733 24.2439 113.694 23.4871C110.655 22.7303 107.482 22.6917 104.426 23.3745C101.37 24.0573 98.5146 25.4426 96.0868 27.4207C93.6591 29.3988 91.7255 31.9152 90.4394 34.7704C89.1533 37.6257 88.55 40.7413 88.6773 43.8702C88.8047 46.9992 89.6591 50.0555 91.173 52.7968C91.7418 53.8267 90.8604 52.5142 92.8637 55.3465L88.3045 66.0537Z" />
                  </mask>
                  <path
                    d="M88.3045 66.0537C85.196 62.8761 84.1651 62.1336 81.8517 57.9444C79.5382 53.7553 78.2325 49.0848 78.0379 44.3032C77.8433 39.5217 78.7652 34.7605 80.7306 30.3972C82.696 26.0339 85.6508 22.1884 89.3608 19.1657C93.0708 16.1429 97.4339 14.0258 102.104 12.9825C106.775 11.9391 111.624 11.998 116.268 13.1545C120.911 14.3111 106.429 14.0337 110.064 17.1458C112.755 19.5507 112.413 17.8366 112.413 17.8366L117.594 24.8979C116.377 22.0122 118.646 22.3599 116.268 20.3234C113.889 18.287 116.733 24.2439 113.694 23.4871C110.655 22.7303 107.482 22.6917 104.426 23.3745C101.37 24.0573 98.5146 25.4426 96.0868 27.4207C93.6591 29.3988 91.7255 31.9152 90.4394 34.7704C89.1533 37.6257 88.55 40.7413 88.6773 43.8702C88.8047 46.9992 89.6591 50.0555 91.173 52.7968C91.7418 53.8267 90.8604 52.5142 92.8637 55.3465L88.3045 66.0537Z"
                    strokeWidth="16.9797"
                    stroke="white"
                    mask="url(#stroke1_592_156)"
                  />
                  <mask id="stroke2_592_156" fill="white">
                    <path d="M88.3043 66.0537C85.1267 62.807 84.3668 62.1853 81.6727 57.9715C79.3593 53.7823 78.2317 49.0848 78.0371 44.3032C77.8425 39.5217 78.7645 34.7605 80.7299 30.3972C82.6953 26.0339 85.6501 22.1884 89.36 19.1656C93.07 16.1428 97.4331 14.0258 102.103 12.9824C106.774 11.939 111.623 11.9979 116.267 13.1545C120.91 14.311 125.221 16.5334 128.856 19.6455C131.547 22.0504 132.308 24.1228 132.308 24.1228L128.439 37.9386C127.541 34.8991 125.883 31.3761 121.932 27.7347C119.553 25.6982 116.732 24.2439 113.693 23.4871C110.655 22.7303 107.481 22.6917 104.425 23.3745C101.369 24.0573 98.5138 25.4426 96.0861 27.4207C93.6583 29.3987 91.7248 31.9151 90.4386 34.7704C89.1525 37.6257 88.5492 40.7413 88.6766 43.8702C88.8039 46.9992 89.6584 50.0555 91.1722 52.7968C92.9327 55.5537 90.1092 52.9287 92.4579 55.6228L88.3043 66.0537Z" />
                  </mask>
                  <path
                    d="M88.3043 66.0537C85.1267 62.807 84.3668 62.1853 81.6727 57.9715C79.3593 53.7823 78.2317 49.0848 78.0371 44.3032C77.8425 39.5216 78.7645 34.7605 80.7299 30.3972C82.6953 26.0339 85.6501 22.1884 89.36 19.1656C93.07 16.1428 97.4331 14.0258 102.103 12.9824C106.774 11.939 111.623 11.9979 116.267 13.1545C120.91 14.311 125.221 16.5334 128.856 19.6455C131.547 22.0504 132.308 24.1228 132.308 24.1228L128.439 37.9386C127.541 34.8991 125.883 31.3761 121.932 27.7347C119.553 25.6982 116.732 24.2439 113.693 23.4871C110.655 22.7303 107.481 22.6917 104.425 23.3745C101.369 24.0573 98.5138 25.4426 96.0861 27.4207C93.6583 29.3987 91.7248 31.9151 90.4386 34.7704C89.1525 37.6257 88.5492 40.7413 88.6766 43.8702C88.8039 46.9992 89.6584 50.0555 91.1722 52.7968C92.9327 55.5537 90.1092 52.9287 92.4579 55.6228L88.3043 66.0537Z"
                    strokeWidth="16.9797"
                    stroke="white"
                    mask="url(#stroke2_592_156)"
                  />
                  <g filter="url(#filter3_f_592_156)">
                    <rect
                      x="125.631"
                      y="16.1094"
                      width="16.7361"
                      height="16.5662"
                      transform="rotate(33.2118 125.631 16.1094)"
                      fill="url(#paint3_linear_592_156)"
                    />
                  </g>
                  <mask id="stroke3_592_156" fill="white">
                    <path d="M130.788 21.7051C134.104 25.3663 134.38 25.5044 136.981 30.552C139.29 35.7546 140.113 41.4951 139.358 47.1368C138.603 52.7784 136.3 58.1007 132.704 62.5131C129.108 66.9255 124.361 70.2556 118.987 72.1339L115.474 62.0821C118.99 60.853 122.097 58.6739 124.449 55.7865C126.802 52.8991 128.31 49.4163 128.804 45.7245C129.061 42.0834 129.061 39.9419 127.956 36.488L130.788 21.7051Z" />
                  </mask>
                  <path
                    d="M130.788 21.7051C134.104 25.3663 134.38 25.5044 136.981 30.552C139.29 35.7546 140.113 41.4951 139.358 47.1368C138.603 52.7784 136.3 58.1007 132.704 62.5131C129.108 66.9255 124.361 70.2556 118.987 72.1339L115.474 62.0821C118.99 60.853 122.097 58.6739 124.449 55.7865C126.802 52.8991 128.31 49.4163 128.804 45.7245C129.061 42.0834 129.061 39.9419 127.956 36.488L130.788 21.7051Z"
                    strokeWidth="16.9797"
                    stroke="white"
                    mask="url(#stroke3_592_156)"
                  />
                </g>
              </g>
            </g>
          </g>
          <g className="logo-o-dot">
            <circle cx="108.82" cy="42.9238" r="7.46338" fill="white" />
          </g>
          <g className="logo-letter logo-d">
            <path
              d="M143 11.9076L154.507 24.961C162.574 26.0532 174.624 24.0597 180.873 27.067C188.698 32.547 190.479 39.2225 188.5 48.3307C186.078 53.5377 182.363 58.4533 176.486 59.8435C168.004 60.675 159.712 59.9248 151.929 60.7165L143 73.828L143.3 74.0975C150.5 74.2738 157.087 74.3288 164.06 74.2738C176.132 74.1785 185.237 75.51 193.862 65.246C195.766 63.4672 199.54 58.019 200.636 55.5263C204 46.7871 204 41.7871 201.694 32.836C201.478 32.2387 201.257 31.6432 201.032 31.0497C198.054 23.2387 192.744 17.8625 185.174 14.4647C177.5 11.2871 163 11.9078 154.469 11.908C154.469 11.908 144.5 11.908 143 11.9076Z"
              fill="white"
            />
          </g>
          <g className="logo-letter logo-e">
            <path d="M215 11.8589H272L262.5 24.2589H225L215 11.8589Z" fill="white" />
            <path d="M272 73.8589L215 73.8589L224.5 61.4589L262 61.4589L272 73.8589Z" fill="white" />
            <path d="M269 48.0254L218 48.0254V35.6254L269 35.6254V48.0254Z" fill="white" />
          </g>
          <defs>
            <mask id="o-ring-reveal" maskUnits="userSpaceOnUse" x="55" y="-5" width="110" height="100">
              <path
                className="o-reveal-arc"
                d="M 128.7372 26.2113 A 26 26 0 1 0 88.9028 59.6363 A 26 26 0 1 0 128.7372 26.2113"
                stroke="white"
                strokeWidth="28"
                strokeLinecap="butt"
                fill="none"
              />
            </mask>
            <filter
              id="filter0_f_592_156"
              x="36.9347"
              y="28.7497"
              width="48.7849"
              height="48.9548"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="8.05461" result="effect1_foregroundBlur_592_156" />
            </filter>
            <filter
              id="filter2_f_592_156"
              x="63.4211"
              y="33.0197"
              width="55.2946"
              height="55.2458"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="8.05461" result="effect1_foregroundBlur_592_156" />
            </filter>
            <filter
              id="filter3_f_592_156"
              x="100.447"
              y="0.000152588"
              width="55.2946"
              height="55.2458"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="8.05461" result="effect1_foregroundBlur_592_156" />
            </filter>
            <linearGradient
              id="paint0_linear_592_156"
              x1="61.2878"
              y1="44.8591"
              x2="61.2097"
              y2="61.5945"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#666666" stopOpacity="0.57" />
              <stop offset="0.625" />
            </linearGradient>
            <linearGradient
              id="paint2_linear_592_156"
              x1="105.341"
              y1="57.3728"
              x2="88.6052"
              y2="57.2947"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#666666" stopOpacity="0.57" />
              <stop offset="1" />
            </linearGradient>
            <linearGradient
              id="paint3_linear_592_156"
              x1="142.367"
              y1="24.3533"
              x2="125.632"
              y2="24.2751"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#666666" stopOpacity="0.57" />
              <stop offset="1" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
