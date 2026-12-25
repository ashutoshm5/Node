# NODE

Interactive web experience for **NODE**, built with React 19, TypeScript, Vite 8, Tailwind CSS v4, Three.js, and custom WebGL2 shaders.

## Features

- **WebGL2 Intro Sequence (`IntroExperience`)**: Full-screen animated wave orb with node-tracking badges (`Community`, `Product`, `Networking`), contract-to-dot morph, SVG NODE logo reveal, scroll lock during playback, and a smooth transition into the homepage (with a 2D Canvas fallback and `prefers-reduced-motion` support).
- **Hero & Rotating Half-Orb (`App`, `Orb`)**: Fluid typography (`Lequire` + `Google Sans`) and navigation header paired with a continuously rotating WebGL2 half-orb (`orb.vert.glsl` / `orb.frag.glsl`) and 2D Canvas / static image fallbacks.
- **Upcoming Summits & Sprints (`EventsOverview`)**: Interactive 3-card stacked deck with grayscale/active transitions and keyboard/ARIA support.
- **Execution Engine (`ExecutionEngine`)**: Interactive execution gauge and step-driven workflow section with dynamic glass-rib backdrop (`FeatureBackdrop`).
- **What We Do (`WhatWeDoSection`, `EmeraldShapesCanvas`)**: Multi-stage 3D animated showcase driven by Three.js GLSL SDF raymarching (`Cross`, `Star`) and a `TorusKnotGeometry` sculpture (`Why NODE` → anticlockwise orbital sweep → `What is NODE` → full `WHAT WE DO` editorial layout with 5 floating circular discipline icon badges and a top black-dissolve blend).
- **What We Offer (`WhatWeOfferSection`)**: Five die-cut pass cards (`Community & Networking`, `Events & Workshops`, `Project Building`, `Resources & Knowledge Sharing`, `Campus Network`) with staggered scroll-reveal animations.
- **Vision, Mission & Impact (`VisionMissionSection`)**: Right-aligned `VISION` and `MISSION` blocks, centered **The Impact We Want to Create** narrative, and 3D `OrbitalGlassDiscs` sculpture.
- **Unified WebGL2 Ambient Backdrop (`AmbientBackground`)**: Single sticky full-viewport WebGL2 fluid gradient spanning seamlessly behind `WhatWeDoSection`, `WhatWeOfferSection`, `VisionMissionSection`, `FaqSection`, and `ContactSection`.
- **FAQ (`FaqSection`)**: Accessible interactive accordion with pointer-hover, click, and keyboard (`Escape`) support.
- **Contact (`ContactSection`)**: Interactive `#5afad6` contact card (`Your name`, `Company or Individual` + conditional organization name, `Mail ID`, `Your phone`, `Services` custom dropdown for `Workshops` / `Community events` / `Mentorship`, `Message`, inline validation, and `Request received` confirmation flow).
- **Scroll Reveals & Footer (`SectionReveal`, `SiteFooter`)**: IntersectionObserver-driven `data-scroll-reveal` entrance animations across sections and a structured ecosystem footer.

## Tech Stack

- **Framework**: React 19 (`react`, `react-dom`)
- **Language**: TypeScript 5.7
- **3D & Shaders**: Three.js (`three`), custom WebGL2 shaders (`NodeAmbient`, `IntroExperience`, `Orb`)
- **Build Tool**: Vite 8 (`@vitejs/plugin-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + custom CSS (`src/index.css`, `src/feature-screens.css`, `src/intro.css`, `src/what-we-do.css`, `src/vision-mission.css`, `src/what-we-offer.css`, `src/site-footer.css`)
- **Fonts**: `Google Sans` (default sans/body) and `Lequire` (display headings), self-hosted in `public/fonts/`
- **Formatting**: `oxfmt`

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck
npx tsc --noEmit

# Production build
npm run build

# Preview production build
npm run preview

# Format code
npm run format
```

## Project Structure

```text
├── .figma/make/site.json            # Document title ("NODE"), description, and favicon config
├── index.html                       # Vite HTML entry shell
├── public/
│   ├── assets/                      # SVGs, PNGs, and intro badge PNGs (public/assets/badges/)
│   ├── fonts/                       # Google Sans and Lequire font files
│   └── favicon.png                  # Browser tab icon
├── src/
│   ├── main.tsx                     # React root mount & global node-ambient registration
│   ├── App.tsx                      # Intro gate, Header, Hero, and page section composition
│   ├── IntroExperience.tsx          # Full-screen WebGL2/Canvas2D intro & logo reveal
│   ├── introBadges.ts               # Intro badge asset paths & SVG data URIs
│   ├── intro.css                    # Scoped intro overlay & keyframe animations
│   ├── Orb.tsx                      # Hero half-orb lifecycle & ResizeObserver
│   ├── orbRenderer.ts               # WebGL2 & Canvas2D renderers for the hero orb
│   ├── orb.vert.glsl                # Hero orb vertex shader
│   ├── orb.frag.glsl                # Hero orb fragment shader
│   ├── EventsOverview.tsx           # Interactive stacked event cards section
│   ├── ExecutionEngine.tsx          # Execution engine section
│   ├── FeatureBackdrop.tsx          # Dynamic glass-rib & glow backdrop
│   ├── WhatWeDoSection.tsx          # Multi-stage 3D What We Do showcase with circular icon badges
│   ├── WhatWeOfferSection.tsx       # Five die-cut pass cards section
│   ├── VisionMissionSection.tsx     # Vision, Mission & Impact section with OrbitalGlassDiscs
│   ├── FaqSection.tsx               # Interactive FAQ accordion
│   ├── ContactSection.tsx           # Dark-themed contact form section
│   ├── SiteFooter.tsx               # Ecosystem footer
│   ├── SectionReveal.tsx            # IntersectionObserver scroll-reveal controller
│   ├── components/
│   │   ├── AmbientBackground.tsx    # React wrapper for unified NodeAmbient WebGL2 fluid backdrop
│   │   ├── EmeraldShapesCanvas.tsx  # Three.js GLSL SDF + Torus Knot 3D canvas for What We Do
│   │   ├── OrbitalGlassDiscs.js/.d.ts # Three.js frosted glass disc ring for Vision & Mission
│   │   ├── NodeLogo.tsx             # Inline NODE SVG wordmark
│   │   └── node-ambient.js          # Reusable WebGL2 simplex-noise fluid background
│   ├── index.css                    # Theme font tokens, base styles, header, hero, and reveal keyframes
│   ├── feature-screens.css          # Events, Execution, and dynamic rib backdrop styles
│   ├── what-we-do.css               # Scoped What We Do choreography & circular badge styles
│   ├── vision-mission.css           # Scoped Vision, Mission & Impact layout styles
│   ├── what-we-offer.css            # Scoped What We Offer pass-cards layout & staggered reveal styles
│   ├── site-footer.css              # Footer layout styles
│   └── three.d.ts                   # Module declaration for Three.js
├── package.json
├── tsconfig.json
└── vite.config.ts
```
