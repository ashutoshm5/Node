# NODE

Interactive web experience for **NODE**, built with React 19, TypeScript, Vite 8, Tailwind CSS v4, Three.js, and custom WebGL2 shaders.

## Features

- **WebGL2 Intro Sequence (`IntroExperience`)**: Full-screen animated wave orb with node-tracking badges (`Community`, `Product`, `Networking`), contract-to-dot morph, SVG NODE logo reveal, scroll lock during playback, and a smooth transition into the homepage (with a 2D Canvas fallback and `prefers-reduced-motion` support).
- **Hero & Rotating Half-Orb (`App`, `Orb`)**: Fluid typography (`Lequire` + `Google Sans`) and navigation header paired with a continuously rotating WebGL2 half-orb (`orb.vert.glsl` / `orb.frag.glsl`) and 2D Canvas / static image fallbacks.
- **Upcoming Summits & Sprints (`EventsOverview`)**: Interactive 3-card stacked deck with grayscale/active transitions and keyboard/ARIA support.
- **Execution Engine (`ExecutionEngine`)**: Interactive execution gauge and step-driven workflow section with dynamic glass-rib backdrop (`FeatureBackdrop`).
- **What We Do (`WhatWeDoSection`)**: Editorial overview (`What is NODE`, `Why NODE`, `A Community Without Disciplinary Boundaries`) over a `NodeAmbient` WebGL2 fluid background with a top black-dissolve blend and bottom-right 3D sculpture.
- **Vision, Mission & Impact (`VisionMissionSection`)**: Right-aligned `VISION` and `MISSION` blocks, centered **The Impact We Want to Create** narrative, `NodeAmbient` WebGL2 background, and 3D `OrbitalGlassDiscs` sculpture.
- **What We Offer (`WhatWeOfferSection`)**: Five die-cut pass cards (`Community & Networking`, `Events & Workshops`, `Project Building`, `Resources & Knowledge Sharing`, `Campus Network`) with staggered scroll-reveal animations over `AmbientBackground`.
- **FAQ (`FaqSection`)**: Accessible interactive accordion over `AmbientBackground` with pointer-hover, click, and keyboard (`Escape`) support.
- **Contact (`ContactSection`)**: Dark-themed contact form (`Name`, `Company or Individual`, `Mail ID`, `Phone No`, `Message`, `Send`) over `AmbientBackground`.
- **Scroll Reveals & Footer (`SectionReveal`, `SiteFooter`)**: IntersectionObserver-driven `data-scroll-reveal` entrance animations across sections and a structured ecosystem footer.

## Tech Stack

- **Framework**: React 19 (`react`, `react-dom`)
- **Language**: TypeScript 5.7
- **3D & Shaders**: Three.js (`three`), custom WebGL2 shaders (`NodeAmbient`, `IntroExperience`, `Orb`)
- **Build Tool**: Vite 8 (`@vitejs/plugin-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + custom CSS (`src/index.css`, `src/feature-screens.css`, `src/intro.css`, `src/vision-mission.css`, `src/what-we-offer.css`, `src/site-footer.css`)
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
│   ├── WhatWeDoSection.tsx          # What We Do section with top black dissolve & WebGL2 backdrop
│   ├── VisionMissionSection.tsx     # Vision, Mission & Impact section with OrbitalGlassDiscs
│   ├── WhatWeOfferSection.tsx       # Five die-cut pass cards section with WebGL2 backdrop
│   ├── FaqSection.tsx               # Interactive FAQ accordion with WebGL2 backdrop
│   ├── ContactSection.tsx           # Dark-themed contact form section
│   ├── SiteFooter.tsx               # Ecosystem footer
│   ├── SectionReveal.tsx            # IntersectionObserver scroll-reveal controller
│   ├── components/
│   │   ├── AmbientBackground.tsx    # React wrapper for NodeAmbient WebGL2 fluid background
│   │   ├── OrbitalGlassDiscs.js/.d.ts # Three.js frosted glass disc ring for Vision & Mission
│   │   ├── NodeLogo.tsx             # Inline NODE SVG wordmark
│   │   └── node-ambient.js          # Reusable WebGL2 simplex-noise fluid background
│   ├── index.css                    # Theme font tokens, base styles, header, hero, and reveal keyframes
│   ├── feature-screens.css          # Events, Execution, and dynamic rib backdrop styles
│   ├── vision-mission.css           # Scoped Vision, Mission & Impact layout styles
│   ├── what-we-offer.css            # Scoped What We Offer pass-cards layout & staggered reveal styles
│   └── site-footer.css              # Footer layout styles
├── package.json
├── tsconfig.json
└── vite.config.ts
```
