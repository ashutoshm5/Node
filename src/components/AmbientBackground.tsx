import { useEffect, useRef } from 'react';
import './node-ambient.js';

interface NodeAmbientOptions {
  speed?: number;
  brightness?: number;
  colorIntensity?: number;
  distortion?: number;
  noiseFrequency?: number;
  grain?: number;
  highlightX?: number;
  highlightY?: number;
  highlightStrength?: number;
}

export default function AmbientBackground({ options }: { options?: NodeAmbientOptions }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const NodeAmbient = (
      window as unknown as {
        NodeAmbient?: new (
          el: HTMLElement,
          opts?: NodeAmbientOptions,
        ) => { destroy: () => void };
      }
    ).NodeAmbient;
    if (!el || typeof NodeAmbient !== 'function') return undefined;

    const onError = (e: Event) => console.warn((e as CustomEvent).detail?.message);
    el.addEventListener('nodeambienterror', onError);
    const ambient = new NodeAmbient(el, options);
    return () => {
      el.removeEventListener('nodeambienterror', onError);
      ambient.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
