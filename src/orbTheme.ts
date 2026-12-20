// Shared aqua palette for the intro and hero, including the Canvas fallback.
export const ORB_AQUA = [116, 255, 236] as const;
export const orbAquaGLSL = 'vec3(116., 255., 236.) / 255.';
export function orbPointColor(blend: number): string {
  const t = Math.max(0, Math.min(1, blend));
  return `rgb(${ORB_AQUA.map(channel => Math.round(channel + (255 - channel) * t)).join(',')})`;
}
