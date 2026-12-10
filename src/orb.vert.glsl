#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 radius;
uniform float offsetY;
uniform float time;
uniform highp int layer;
uniform float rowCount;
out float crossSection;
out float depth;
out float colorPhase;
out float strandWeight;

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

// Closed ribbons follow wavy latitudes. Taper displacement near each
// pole so the individual loops describe a rounded, open volume.
vec3 pointOnWave(float longitude, float latitude) {
  float envelope = cos(latitude);
  float travel = longitude - time * 0.20;
  float bend = 0.23 * sin(2. * travel + 2.8 * latitude)
             + 0.105 * sin(3. * longitude - 3.5 * latitude + time * 0.27);
  float yAngle = latitude + envelope * bend;
  float twist = longitude + 0.62 * sin(latitude * 2.0 + time * 0.16) + time * 0.25;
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
  float scale = radius.x;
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
  tangent *= radius / radius.x;
  vec2 normal = vec2(-tangent.y, tangent.x) / max(length(tangent), 0.000001);
  float halfWidth = max(1.3, scale * 0.008);
  vec2 position = p.xy * radius + vec2(0., offsetY);
  if (layer != 2) position += normal * side * halfWidth;
  gl_Position = vec4(2. * position / resolution, 0., 1.);
  gl_PointSize = max(3.6, scale * 0.032) * mix(0.62, 1.15, smoothstep(-0.65, 0.85, p.z));
  crossSection = side;
  depth = smoothstep(-0.65, 0.85, p.z);
  strandWeight = 0.84 + 0.16 * cos(4. * latitude + longitude);
  colorPhase = sin(2. * longitude + 3.2 * latitude - time * 0.73
                   + 0.75 * sin(longitude - 2. * latitude));
}
