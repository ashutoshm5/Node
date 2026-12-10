# Architecture

## 1. Document Shell & Build Pipeline

- **`index.html` + `vite.config.ts` + `.figma/make/site.json`**:
  - `vite.config.ts` uses `figmaSiteConfiguration` to inject `title` (`"NODE"`), `description`, and `icons.icon` (`"/favicon.png"`) from `.figma/make/site.json` into the HTML comment slots in `index.html`.
  - Tailwind CSS v4 is integrated via `@tailwindcss/vite` and imported in `src/index.css`.

## 2. Application Flow (`src/App.tsx`)

`App` renders two layers on initial load:
1. `IntroExperience` (mounted while `showIntro` is `true`), fixed over the viewport (`z-index: 100`).
2. `<main className="node-page" id="home">` containing:
   - `.composition`: `Header`, `.hero` (`CONNECT | BUILD | LAUNCH`, copy, `Explore` CTA), and `Orb`.
   - `EventsOverview` (`#events`).
   - `ExecutionOverview` (`#execution`).

When `IntroExperience` finishes its animation sequence, it applies `.exiting` (opacity/scale/blur transition over `750ms`), restores document scroll, and invokes `onComplete()` to unmount itself.

## 3. Intro Experience (`src/IntroExperience.tsx`, `src/intro.css`, `src/introBadges.ts`)

- **Scroll Locking**: Sets `document.documentElement.style.overflow = "hidden"` and `document.body.style.overflow = "hidden"` on mount, restoring previous values on cleanup.
- **Rendering Backend**:
  - Attempts to initialize a `webgl2` context using inline vertex/fragment shaders (instanced `TRIANGLE_STRIP` ribbons, `TRIANGLE_STRIP` cross-links, and `POINTS` nodes).
  - Falls back to a 2D Canvas renderer (`drawCanvas`) if WebGL2 is unavailable or if `webglcontextlost` fires.
- **Camera & Badge Timeline**:
  - `allStops` binds 6 embedded SVG badges (`introBadges`) and 3 cloned group badges to specific `(row, slot)` points on the 3D wave surface.
  - `updateShot` drives camera zoom (`zoom`), aim (`aimX`, `aimY`), and spin (`spin`) across `SHOT.groupMove`, `SHOT.groupArrival`, `SHOT.wide`, and `SHOT.end`.
- **Morph & Logo Reveal**:
  - At `clock >= SHOT.end`, `.morph.ending` contracts the orb into a white disc (`intro-contract` / `intro-white-disc`).
  - On `animationend` of `intro-contract`, `finishMorph()` triggers `.intro-node-logo.reveal`, animating the `O` ring sweep (`o-reveal-arc`), dot handoff, and staggered `N`, `D`, `E` letter entrances before exiting to the homepage.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, skips the WebGL morph and transitions directly after a short logo display.

## 4. Hero Half-Orb (`src/Orb.tsx`, `src/orbRenderer.ts`, `src/orb.vert.glsl`, `src/orb.frag.glsl`)

- **Lifecycle**: `Orb.tsx` observes `.orb-stage` with `ResizeObserver`, handles `visibilitychange` and `prefers-reduced-motion`, and manages `webglcontextlost` / `webglcontextrestored`.
- **Scale Synchronization**: Computes `unit = Math.min(1.25, Math.max(0.5, stage.clientWidth / 1280)) * ratio`, matching `--orb-u` in `src/index.css` so WebGL2, Canvas 2D, and the fallback `<img>` stay aligned across viewports.
- **Draw Passes (`createWebGLRenderer`)**:
  - `layer = 0`: `72` latitude ribbons (`240` segments).
  - `layer = 1`: inter-row diagonal connectors.
  - `layer = 2`: glowing white/neon-green points.

## 5. Responsive Scaling System (`src/index.css`, `src/feature-screens.css`)

The layout uses a container-query unit (`container-type: inline-size` on `.node-page`) derived from the `1280px` reference frame (`0.078125cqw = 100cqw / 1280`):

- **Base & Clamped Units**:
  - `--u: min(0.078125cqw, 1px)`
  - `--header-u: clamp(0.76px, var(--u), 1px)` (switches to a 2-row grid with `clamp(0.68px, 0.215cqw, 0.88px)` at `<= 860px`)
  - `--title-u: max(var(--u), min(0.098cqw, 0.52px))` (prevents the hero title from shrinking below readable size on `320px–530px` phones)
  - `--button-u: clamp(0.8px, var(--u), 1px)`
  - `--orb-u: clamp(0.5px, 0.078125cqw, 1.25px)`
  - `--card-u`: `clamp(0.75px, var(--u), 1px)` above `768px` and `min(0.189cqw, 0.75px)` at `<= 767px` for a zero-jump transition across the breakpoint.
- **Breakpoints**:
  - `<= 960px`: `ExecutionOverview` switches from absolute 3-note positioning around `.execution-art` to a centered stacked grid (`.execution-notes`).
  - `<= 860px`: `Header` switches to a 2-row layout and `.orb-stage` adjusts its vertical start.
  - `<= 767px`: Mobile spacing and typography adjustments.

## 6. Dynamic Glass-Rib Backdrop (`src/FeatureBackdrop.tsx`, `src/feature-screens.css`)

- Both `EventsOverview` (`variant="events"`, bottom-anchored) and `ExecutionOverview` (`variant="execution"`, top-anchored with `--flip-y: -1`) render `FeatureBackdrop` so the inner 14 ribs per side meet seamlessly at the section boundary using the original SVG masks.
- On viewports wider than `1280px`, a `ResizeObserver` measures `.feature-screen` vs `.feature-backdrop` and dynamically adds outer ribs (`step: +49` on right, `step: -50.235` on left) inside `.backdrop-extra`, removing them again when the viewport shrinks to `<= 1280px`.
- `.backdrop-extra` spans `width: 100cqw` with a vertical `mask-image` fade so overflow ribs extend edge-to-edge without horizontal clipping or hard tip edges.
