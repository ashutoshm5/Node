import type { ComponentType, CSSProperties } from 'react';

export interface OrbitalGlassDiscsProps {
  discCount?: number;
  discDiameter?: number;
  discThickness?: number;
  bevelRadius?: number;
  orbitalRadius?: number;
  rotationSpeed?: number;
  phaseOffset?: number;
  formationTilt?: [number, number, number];
  glassTransparency?: number;
  reflectionIntensity?: number;
  iridescence?: number;
  materialColors?: {
    shadow?: string;
    emerald?: string;
    turquoise?: string;
    aqua?: string;
    highlight?: string;
  };
  backgroundTransparency?: boolean;
  paused?: boolean;
  respectReducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

declare const OrbitalGlassDiscs: ComponentType<OrbitalGlassDiscsProps>;
export default OrbitalGlassDiscs;
