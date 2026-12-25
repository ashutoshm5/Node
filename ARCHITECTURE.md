# Architecture

## 1. Document Shell & Build Pipeline

- **`index.html` + `vite.config.ts` + `.figma/make/site.json`**:
  - `vite.config.ts` uses `figmaSiteConfiguration` to inject `title` (`"NODE"`), `description`, and `icons.icon` (`"/favicon.png"`) from `.figma/make/site.json` into the HTML comment slots in `index.html`.
  - Tailwind CSS v4 is integrated via `@tailwindcss/vite` and imported in `src/index.css`.
  - `src/index.css` defines self-hosted `@font-face` rules for `Google Sans` (Regular/Medium/Bold) and `Lequire`, and maps `--font-sans`, `--font-body`, and `--font-display` in `@theme` so `Google Sans` is used everywhere `Lequire` is not explicitly applied.

## 2. Application Flow (`src/App.tsx`)

`App` renders two layers on initial load:
1. `IntroExperience` (mounted while `showIntro` is `true`), fixed over the viewport (`z-index: 100`).
2. `.node-page` containing `<main id="home">` and `<SiteFooter />`:
   - `.composition`: `Header` (`Home`, `Community`, `Programs`, `Team`, `Events`, plus `Login`/`Signup`), `.hero` (`CONNECT | BUILD | LAUNCH`, copy, `Explore` CTA), and `Orb`.
   - `EventsOverview` (`#events`)
   - `ExecutionEngine`
   - `WhatWeDoSection` (`#what-we-do`)
   - `WhatWeOfferSection` (`#what-we-offer`)
   - `VisionMissionSection` (`#about-us`)
   - `FaqSection` (`#faq`)
   - `ContactSection` (`#contact`)
   - `SiteFooter`
3. `SectionReveal`: Observes `.node-page [data-scroll-reveal]` elements with `IntersectionObserver`, transitioning `data-reveal-state` from `"pending"` to `"entered"` to trigger `section-content-enter` animations.

When `IntroExperience` finishes its animation sequence, it applies `.exiting` (opacity/scale/blur transition over `750ms`), restores document scroll, and invokes `onComplete()` to unmount itself.

## 3. Intro Experience (`src/IntroExperience.tsx`, `src/intro.css`, `src/introBadges.ts`)

- **Scroll Locking**: Sets `document.documentElement.style.overflow = "hidden"` and `document.body.style.overflow = "hidden"` on mount, restoring previous values on cleanup.
- **Rendering Backend**: Initializes a `webgl2` context with inline shaders (or falls back to 2D Canvas on unsupported/lost contexts).
- **Badge Stops**: `introBadges` binds the first three sequential stops (`Community`, `Product`, `Networking` PNGs in `public/assets/badges/`) and three grouped SVG badges to points on the 3D wave surface.
- **Morph & Logo Reveal**: Contracts into a white disc and reveals the animated `NODE` SVG wordmark before exiting. Under `prefers-reduced-motion: reduce`, skips the WebGL morph.

## 4. Hero Half-Orb & Dynamic Rib Backdrop

- **Hero Half-Orb (`src/Orb.tsx`, `src/orbRenderer.ts`, `src/orb.vert.glsl`, `src/orb.frag.glsl`)**: Observes `.orb-stage` with `ResizeObserver`, synchronizes scale with `--orb-u`, and renders `72` latitude ribbons, diagonal connectors, and glowing points.
- **Dynamic Glass-Rib Backdrop (`src/FeatureBackdrop.tsx`, `src/feature-screens.css`)**: Shared by `EventsOverview` and `ExecutionEngine`, dynamically adding/removing outer glass ribs on viewports wider than `1280px`.

## 5. WebGL2 Ambient Background & 3D Three.js Sections

- **`NodeAmbient` (`src/components/node-ambient.js`, `src/components/AmbientBackground.tsx`)**:
  - Mounted once inside a sticky full-viewport backdrop container in `src/App.tsx` behind `WhatWeDoSection`, `WhatWeOfferSection`, `VisionMissionSection`, `FaqSection`, and `ContactSection` so all five gradient-backed sections transition seamlessly with no horizontal seams.
  - Automatically pauses when offscreen/hidden or under `prefers-reduced-motion`, and cleans up WebGL resources on unmount.
- **`WhatWeDoSection` (`src/WhatWeDoSection.tsx`, `src/what-we-do.css`, `src/components/EmeraldShapesCanvas.tsx`)**:
  - Uses a `200px` top black-dissolve gradient overlay (`#000000` → `transparent`) to blend cleanly from `ExecutionEngine`.
  - Runs an IntersectionObserver-triggered 60fps `requestAnimationFrame` choreography synchronized with Three.js GLSL SDF raymarched shapes (`Cross`, `Star`) and a `TorusKnotGeometry` sculpture (`Why NODE` → orbital sweep → `What is NODE` → full `WHAT WE DO` timeline + 5 circular Figma discipline icon badges, with a `240px` bottom canvas bleed so the lower-left star extends uncropped toward the next section).
- **`WhatWeOfferSection` (`src/WhatWeOfferSection.tsx`, `src/what-we-offer.css`)**:
  - Renders five die-cut ticket pass cards (`Community & Networking`, `Events & Workshops`, `Project Building`, `Resources & Knowledge Sharing`, `Campus Network`) and their accompanying descriptions over the shared backdrop.
  - Uses `data-scroll-reveal="intro"` on the header and `data-scroll-reveal="rise"` with staggered `70ms` delays across the five pass columns.
- **`VisionMissionSection` (`src/VisionMissionSection.tsx`, `src/vision-mission.css`, `src/components/OrbitalGlassDiscs.js`)**:
  - Renders 10 Three.js `MeshPhysicalMaterial` frosted emerald-teal glass discs (`backgroundTransparency={true}`) on the left, right-aligned `VISION` / `MISSION` blocks, and centered **The Impact We Want to Create** copy.
- **`FaqSection` & `ContactSection` (`src/FaqSection.tsx`, `src/ContactSection.tsx`)**:
  - Both sit transparently over the shared `AmbientBackground` with `Google Sans` typography; `FaqSection` uses CSS grid-row transitions for accessible accordion expansion, and `ContactSection` renders the `#5afad6` contact card with controlled fields (`Your name`, `Company or Individual`, `Mail ID`, `Your phone`, custom `Services` dropdown, `Message`), inline validation, and a `Request received` confirmation view.
