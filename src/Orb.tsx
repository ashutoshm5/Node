import { useEffect, useRef, useState } from "react";
import { createCanvasRenderer, createWebGLRenderer, type OrbRenderer } from "./orbRenderer";

export default function Orb() {
  const [activeRenderer, setActiveRenderer] = useState<OrbRenderer["kind"] | null>(null);
  const [showFallback, setShowFallback] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const webglRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const webglCanvas = webglRef.current!;
    const flatCanvas = canvasRef.current!;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: OrbRenderer | undefined;
    let active: OrbRenderer["kind"] | null = null;
    let frame = 0;
    let previousTime = 0;
    let elapsed = 0;

    function draw(now: number) {
      frame = 0;
      if (!renderer || document.hidden) return;

      const { canvas } = renderer;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(stage.clientWidth * ratio);
      const height = Math.round(stage.clientHeight * ratio);
      if (!width || !height) return;

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      if (previousTime && !reducedMotion.matches) {
        elapsed += Math.min((now - previousTime) / 1000, 0.05);
      }
      previousTime = now;

      const unit = Math.min(1.25, Math.max(0.5, stage.clientWidth / 1280)) * ratio;
      renderer.draw(width, height, unit, reducedMotion.matches ? 0 : elapsed);
      if (active !== renderer.kind) {
        active = renderer.kind;
        setActiveRenderer(active);
      }
      if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      previousTime = 0;
      if (renderer && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function selectRenderer(next: OrbRenderer | undefined) {
      renderer?.dispose();
      renderer = next;
      setShowFallback(!next);
      active = null;
      setActiveRenderer(null);
      refresh();
    }

    function initialize() {
      selectRenderer(createWebGLRenderer(webglCanvas) ?? createCanvasRenderer(flatCanvas));
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      selectRenderer(createCanvasRenderer(flatCanvas));
    }

    const observer = new ResizeObserver(refresh);
    observer.observe(stage);
    webglCanvas.addEventListener("webglcontextlost", onContextLost);
    webglCanvas.addEventListener("webglcontextrestored", initialize);
    reducedMotion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    initialize();

    return () => {
      observer.disconnect();
      webglCanvas.removeEventListener("webglcontextlost", onContextLost);
      webglCanvas.removeEventListener("webglcontextrestored", initialize);
      reducedMotion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      cancelAnimationFrame(frame);
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      className="orb-stage"
      id="orb"
      ref={stageRef}
      data-renderer={activeRenderer ?? undefined}
      role="img"
      aria-label="An orb of connected white and aqua points"
    >
      {showFallback && (
        <img className="orb-fallback absolute max-w-none" src="/assets/orb-aqua.svg?theme=aqua-v2" alt="" />
      )}
      <canvas ref={webglRef} hidden={activeRenderer !== "webgl"} aria-hidden="true" />
      <canvas ref={canvasRef} hidden={activeRenderer !== "canvas"} aria-hidden="true" />
    </div>
  );
}
