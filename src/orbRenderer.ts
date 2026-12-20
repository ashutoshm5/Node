import { orbPointColor, orbAquaGLSL } from "./orbTheme";
import vertexSource from "./orb.vert.glsl?raw";
import fragmentTemplate from "./orb.frag.glsl?raw";

const fragmentSource = fragmentTemplate.replace("ORB_AQUA", orbAquaGLSL);

const ROWS = 72;
const SLOTS = 44;
const TAU = 2 * Math.PI;
const RADIUS_X = 900;
const RADIUS_Y = 975;
// Leave headroom above the design's crop for the animated rim and point glow.
const TOP_INSET = 40;

export interface OrbRenderer {
  kind: "webgl" | "canvas";
  canvas: HTMLCanvasElement;
  draw: (width: number, height: number, unit: number, elapsed: number) => void;
  dispose: () => void;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function createWebGLRenderer(canvas: HTMLCanvasElement): OrbRenderer | undefined {
  let gl: WebGL2RenderingContext | null;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
    });
  } catch {
    return;
  }
  if (!gl || gl.isContextLost()) return;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = vertex && fragment ? gl.createProgram() : null;
  if (program && vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  if (vertex) gl.deleteShader(vertex);
  if (fragment) gl.deleteShader(fragment);
  if (!program) return;
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  const resolution = gl.getUniformLocation(program, "resolution");
  const radius = gl.getUniformLocation(program, "radius");
  const offsetY = gl.getUniformLocation(program, "offsetY");
  const time = gl.getUniformLocation(program, "time");
  const layer = gl.getUniformLocation(program, "layer");
  gl.useProgram(program);
  gl.uniform1f(gl.getUniformLocation(program, "rowCount"), ROWS);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    kind: "webgl",
    canvas,
    draw(width, height, unit, elapsed) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform2f(radius, RADIUS_X * unit, RADIUS_Y * unit);
      gl.uniform1f(offsetY, height / 2 - (RADIUS_Y + TOP_INSET) * unit);
      gl.uniform1f(time, elapsed);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(layer, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 482, ROWS);
      gl.uniform1i(layer, 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, (ROWS - 1) * SLOTS);
      gl.uniform1i(layer, 2);
      gl.drawArraysInstanced(gl.POINTS, 0, 1, ROWS * SLOTS);
    },
    dispose() {
      if (!gl.isContextLost()) {
        gl.useProgram(null);
        gl.deleteProgram(program);
      }
    },
  };
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

function project(longitude: number, latitude: number, elapsed: number) {
  const bend =
    0.23 * Math.sin(2 * (longitude - elapsed * 0.2) + 2.8 * latitude) +
    0.105 * Math.sin(3 * longitude - 3.5 * latitude + elapsed * 0.27);
  const angle = latitude + Math.cos(latitude) * bend;
  const twist = longitude + 0.62 * Math.sin(2 * latitude + elapsed * 0.16) + elapsed * 0.25;
  const x = Math.cos(angle) * Math.cos(twist);
  const y = Math.sin(angle);
  const z = Math.cos(angle) * Math.sin(twist);
  const tiltedY = y * Math.cos(-0.19) - z * Math.sin(-0.19);
  const depth = y * Math.sin(-0.19) + z * Math.cos(-0.19);
  const px = x * Math.cos(0.25) - tiltedY * Math.sin(0.25);
  const py = x * Math.sin(0.25) + tiltedY * Math.cos(0.25);
  const azimuth = Math.atan2(py, px);
  const rim = smooth(clamp((Math.hypot(px, py) - 0.55) / 0.45));
  const ripple =
    1 +
    rim *
      (0.016 * Math.sin(3 * azimuth - 0.62 * elapsed) +
        0.008 * Math.sin(5 * azimuth + 0.42 * elapsed));
  const phase = Math.sin(
    2 * longitude + 3.2 * latitude - elapsed * 0.73 + 0.75 * Math.sin(longitude - 2 * latitude),
  );
  const blend = smooth(clamp((phase + 0.97) / 0.67));
  return {
    x: px * ripple,
    y: -py * ripple,
    strength: 0.075 + 0.925 * smooth(clamp((depth + 0.65) / 1.5)),
    color: orbPointColor(blend),
  };
}

export function createCanvasRenderer(canvas: HTMLCanvasElement): OrbRenderer | undefined {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  return {
    kind: "canvas",
    canvas,
    draw(width, height, unit, elapsed) {
      const rx = RADIUS_X * unit;
      const ry = RADIUS_Y * unit;
      const bottom = (height - TOP_INSET * unit) / ry - 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(rx, 0, 0, ry, width / 2, ry + TOP_INSET * unit);
      ctx.lineWidth = Math.max(0.0028, 0.65 / rx);
      ctx.lineCap = "round";

      let previous: ReturnType<typeof project>[] = [];
      for (let row = 0; row < ROWS; row++) {
        const latitude = ((row + 0.5) / ROWS - 0.5) * Math.PI;
        const count = Math.max(4, Math.round(SLOTS * Math.cos(latitude)));
        const offset = (row % 2) * 0.5 + 0.16 * Math.sin(row * 1.7);
        const points = Array.from({ length: count }, (_, i) =>
          project((TAU * (i + offset)) / count, latitude, elapsed),
        );
        for (let i = 0; i < count; i++) {
          const point = points[i];
          const next = points[(i + 1) % count];
          if (Math.min(point.y, next.y) > bottom + 0.035) continue;
          const mid = project((TAU * (i + offset + 0.5)) / count, latitude, elapsed);
          ctx.strokeStyle = point.color;
          ctx.globalAlpha = 0.6 * point.strength;
          ctx.beginPath();
          ctx.moveTo(point.x, point.y);
          ctx.quadraticCurveTo(
            2 * mid.x - (point.x + next.x) / 2,
            2 * mid.y - (point.y + next.y) / 2,
            next.x,
            next.y,
          );
          ctx.stroke();
          if (row && (row + i) % 4 === 0) {
            const neighbor = previous[Math.round((i * previous.length) / count) % previous.length];
            ctx.globalAlpha = 0.25 * point.strength;
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(neighbor.x, neighbor.y);
            ctx.stroke();
          }
          ctx.globalAlpha = point.strength;
          ctx.fillStyle = point.color;
          ctx.beginPath();
          ctx.arc(
            point.x,
            point.y,
            Math.max(0.55 / rx, 0.0055 * (0.6 + point.strength * 0.55)),
            0,
            TAU,
          );
          ctx.fill();
        }
        previous = points;
      }
    },
    dispose() {},
  };
}
