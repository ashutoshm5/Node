import { useEffect, useRef, useState, type CSSProperties } from "react";

type Rib = readonly [x: number, y: number, height: number, maskY: number];

// Matches the per-side mask asset sizes and rib step in feature-screens.css.
const bankGeometry = {
  right: { maskWidth: 814, flipX: false, step: 49 },
  left: { maskWidth: 834.513, flipX: true, step: -50.235 },
} as const;

const FRAME_WIDTH = 1280;

const executionGlows = {
  left: "/assets/61fcb3e3cef2441a.svg?theme=aqua-v2",
  right: "/assets/db9ec235993be8c1.svg?theme=aqua-v2",
};

const layers = {
  events: {
    right: {
      glow: [439.252, -30.229],
      maskX: 499,
      ribs: [
        [1087, 94, 772, -94],
        [1037.95, 135.14, 730.196, -135.137],
        [988.95, 177.15, 730.196, -177.155],
        [939.95, 218.04, 730.196, -218.037],
        [890.95, 258.92, 730.196, -258.919],
        [841.95, 300.94, 730.196, -300.936],
        [792.95, 341.82, 730.196, -341.818],
        [743.95, 382.7, 730.196, -382.7],
        [694.95, 424.72, 730.196, -424.718],
        [645.95, 465.6, 730.196, -465.6],
        [596.95, 500.8, 730.196, -500.803],
        [1136, 59.05, 806.282, -59.052],
        [1185, 34, 839, -34],
        [1234, 0, 873, 0],
      ],
    },
    left: {
      glow: [-263.199, 122.016],
      maskX: -35.73,
      ribs: [
        [145.73, 249.37, 791.455, -96.369],
        [196.01, 291.54, 748.598, -138.543],
        [246.25, 334.62, 748.598, -181.619],
        [296.48, 376.53, 748.598, -223.531],
        [346.72, 418.44, 748.598, -265.444],
        [396.95, 461.52, 748.598, -308.52],
        [447.19, 503.43, 748.598, -350.432],
        [497.42, 545.34, 748.598, -392.344],
        [547.66, 588.42, 748.598, -435.421],
        [597.89, 630.33, 748.598, -477.333],
        [648.13, 666.42, 748.598, -513.424],
        [95.49, 213.54, 826.601, -60.54],
        [45.26, 187.86, 860.143, -34.857],
        [-4.98, 153, 895, 0],
      ],
    },
  },
  execution: {
    right: {
      glow: [443.252, -201.784],
      maskX: 503,
      ribs: [
        [1087, -31, 772, -6],
        [1037.95, -30.33, 730.196, -6.666],
        [988.95, -72.35, 730.196, 35.352],
        [939.95, -113.23, 730.196, 76.233],
        [890.95, -154.12, 730.196, 117.116],
        [841.95, -196.13, 730.196, 159.133],
        [792.95, -237.01, 730.196, 200.015],
        [743.95, -277.9, 730.196, 240.897],
        [694.95, -319.91, 730.196, 282.914],
        [645.95, -360.8, 730.196, 323.796],
        [596.95, -396, 730.196, 359],
        [1136, -30.33, 806.282, -6.666],
        [1185, -38, 839, 1],
        [1234, -38, 873, 1],
      ],
    },
    left: {
      glow: [-261.199, -375.941],
      maskX: -33.73,
      ribs: [
        [145.73, -198.8, 791.455, -8.198],
        [196.01, -198.12, 748.598, -8.881],
        [246.25, -241.2, 748.598, 34.195],
        [296.48, -283.11, 748.598, 76.108],
        [346.72, -325.02, 748.598, 118.02],
        [396.95, -368.1, 748.598, 161.096],
        [447.19, -410.01, 748.598, 203.008],
        [497.42, -451.92, 748.598, 244.921],
        [547.66, -495, 748.598, 287.997],
        [597.89, -536.91, 748.598, 329.909],
        [648.13, -573, 748.598, 366],
        [95.49, -198.12, 826.601, -8.881],
        [45.26, -205.98, 860.143, -1.022],
        [-4.98, -205.98, 895, -1.022],
      ],
    },
  },
} satisfies Record<
  string,
  Record<"right" | "left", { glow: [number, number]; maskX: number; ribs: Rib[] }>
>;

export default function FeatureBackdrop({ variant }: { variant: keyof typeof layers }) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const [extraCount, setExtraCount] = useState({ right: 0, left: 0 });
  const [leftClip, setLeftClip] = useState(0);

  useEffect(() => {
    const el = backdropRef.current;
    const screen = el?.parentElement;
    if (!el || !screen) return;

    function update() {
      if (!el || !screen) return;
      const screenWidth = screen.clientWidth;
      const baseWidth = el.clientWidth;
      if (!baseWidth) return;
      const unit = baseWidth / FRAME_WIDTH;
      const overflowEachSide = Math.max(0, (screenWidth - baseWidth) / 2 / unit);
      setLeftClip((baseWidth - screenWidth) / 2 / unit);

      if (!overflowEachSide) {
        setExtraCount((prev) => (prev.right === 0 && prev.left === 0 ? prev : { right: 0, left: 0 }));
        return;
      }
      const next = {
        right: Math.ceil(overflowEachSide / bankGeometry.right.step) + 1,
        left: Math.ceil(overflowEachSide / Math.abs(bankGeometry.left.step)) + 1,
      };
      setExtraCount((prev) =>
        prev.right === next.right && prev.left === next.left ? prev : next,
      );
    }

    const observer = new ResizeObserver(update);
    observer.observe(screen);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="feature-backdrop" data-variant={variant} ref={backdropRef} aria-hidden="true">
      <img
        className="node-background pointer-events-none absolute max-w-none"
        src="/assets/5505c6f59aa07770.svg?theme=aqua-v2"
        alt=""
      />
      {(["right", "left"] as const).map((side) => {
        const { glow, maskX, ribs } = layers[variant][side];
        const maskY = ribs[0][1] + ribs[0][3];
        const { maskWidth, flipX, step } = bankGeometry[side];
        const outerRib = ribs[ribs.length - 1];
        const extraRibs = Array.from({ length: extraCount[side] }, (_, i) => [
          outerRib[0] + step * (i + 1),
          outerRib[1],
          outerRib[2],
        ]);
        const softenLeftJoin = variant === "events" && side === "left" && extraRibs.length > 0;
        const fadedRibs = variant === "events" && side === "left"
          ? new Set(
              [...ribs, ...extraRibs]
                .map(([x]) => x)
                .filter((x) => x + Math.abs(step) > leftClip)
                .sort((a, b) => a - b)
                .slice(0, 3),
            )
          : undefined;

        return (
          <div className="backdrop-bank" data-side={side} key={side}>
            <img
              className="backdrop-glow"
              src={variant === "events" ? "/assets/events-glow.svg" : executionGlows[side]}
              style={{ "--x": glow[0], "--y": glow[1] } as CSSProperties}
              alt=""
            />
            {/* Figma masks each bank as a group and flips the mask with it. Every group spans the
                full frame width so both sections rasterize the ribs on identical pixel columns;
                only the mask image is offset (pre-flip) to land at the Figma mask position. */}
            <div
              className="backdrop-mask"
              style={
                {
                  "--y": maskY,
                  "--mask-x": flipX ? FRAME_WIDTH - maskX - maskWidth : maskX,
                } as CSSProperties
              }
            >
              <div className="backdrop-mask-content">
                {ribs.map(([x, y, height]) => (
                  <div
                    className="backdrop-rib"
                    data-soft-fade={fadedRibs?.has(x) || undefined}
                    data-glass-join={softenLeftJoin && x === outerRib[0] || undefined}
                    key={x}
                    style={{ "--x": x, "--y": y - maskY, "--height": height } as CSSProperties}
                  />
                ))}
              </div>
            </div>
            {extraRibs.length > 0 && (
              <div className="backdrop-extra" style={{ "--y": maskY } as CSSProperties}>
                <div className="backdrop-mask-content">
                  {extraRibs.map(([x, y, height]) => (
                    <div
                      className="backdrop-rib"
                      data-soft-fade={fadedRibs?.has(x) || undefined}
                      data-glass-join={softenLeftJoin && x === extraRibs[0][0] || undefined}
                      key={x}
                      style={{ "--x": x, "--y": y - maskY, "--height": height } as CSSProperties}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
