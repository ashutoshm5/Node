import type { ComponentType, CSSProperties } from 'react';

export interface KineticRibbonProps {
  panelCount?: number;
  panelHeight?: number;
  panelDepth?: number;
  panelThickness?: number;
  bevelRadius?: number;
  panelSpacing?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  twistIntensity?: number;
  animationSpeed?: number;
  materialColors?: {
    background?: string;
    shadow?: string;
    emerald?: string;
    metallic?: string;
    turquoise?: string;
    aqua?: string;
    mint?: string;
  };
  reflectionIntensity?: number;
  transparency?: number;
  cameraPosition?: [number, number, number];
  backgroundOpacity?: number;
  paused?: boolean;
  respectReducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

declare const KineticRibbon: ComponentType<KineticRibbonProps>;
export default KineticRibbon;
