#version 300 es
precision highp float;
uniform highp int layer;
in float crossSection;
in float depth;
in float colorPhase;
in float strandWeight;
out vec4 pixel;

const vec3 neon = vec3(57., 255., 20.) / 255.;
const vec3 white = vec3(0.98, 1., 0.99);

void main() {
  float d = abs(crossSection);
  if (layer == 2) d = length(gl_PointCoord * 2. - 1.);
  float coreWidth = layer == 2 ? 0.31 : 0.23;
  float aa = clamp(fwidth(d) * 0.5, 0.008, 0.45);
  float core = 1. - smoothstep(coreWidth - aa, coreWidth + aa, d);
  float glow = exp(-5. * d * d) * (1. - smoothstep(0.72, 1., d));
  vec3 color = mix(neon, white, smoothstep(-0.97, -0.30, colorPhase));
  float intensity = mix(0.075, 1., depth) * strandWeight;
  float brightness = layer == 2 ? 1.45 : (layer == 1 ? 0.25 : 0.58);
  vec3 light = min(color * intensity * brightness * (core + 0.24 * glow), vec3(1.));
  pixel = vec4(light, max(max(light.r, light.g), light.b));
}
