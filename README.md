# NODE

Interactive web experience for **NODE**, built with React 19, TypeScript, Vite 8, Tailwind CSS v4, and custom WebGL2 shaders.

## Features

- **WebGL2 Intro Sequence (`IntroExperience`)**: Full-screen animated wave orb with node-tracking badges, contract-to-dot morph, SVG NODE logo reveal, scroll lock during playback, and a smooth transition into the homepage (with a 2D Canvas fallback and `prefers-reduced-motion` support).
- **Hero & Rotating Half-Orb (`App`, `Orb`)**: Fluid typography and navigation header paired with a continuously rotating WebGL2 half-orb (`orb.vert.glsl` / `orb.frag.glsl`) and 2D Canvas / static image fallbacks.
- **Upcoming Summits & Sprints (`EventsOverview`)**: Interactive 3-card stacked deck with grayscale/active transitions and keyboard/ARIA support.
- **Built for Execution (`ExecutionOverview`)**: Editorial visual composition that adapts from a 3-note desktop layout to a stacked tablet/mobile layout.
- **Dynamic Glass-Rib Backdrop (`FeatureBackdrop`)**: Seamlessly joins the Events and Execution sections and dynamically adds/removes outer glass ribs on viewports wider than `1280px`.

## Tech Stack

- **Framework**: React 19 (`react`, `react-dom`)
- **Language**: TypeScript 5.7
- **Build Tool**: Vite 8 (`@vitejs/plugin-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + custom CSS (`src/index.css`, `src/feature-screens.css`, `src/intro.css`)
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
├── .figma/make/site.json      # Document title ("NODE"), description, and favicon config
├── index.html                 # Vite HTML entry shell
├── public/
│   ├── assets/                # SVGs and PNGs for logos, backgrounds, masks, and photos
│   ├── fonts/                 # Google Sans and Lequire font files
│   └── favicon.png            # Browser tab icon
├── src/
│   ├── main.tsx               # React root mount
│   ├── App.tsx                # Intro gate, Header, Hero, and section composition
│   ├── IntroExperience.tsx    # Full-screen WebGL2/Canvas2D intro & logo reveal
│   ├── introBadges.ts         # Embedded SVG badge assets for the intro sequence
│   ├── intro.css              # Scoped intro overlay & keyframe animations
│   ├── Orb.tsx                # Hero half-orb lifecycle & ResizeObserver
│   ├── orbRenderer.ts         # WebGL2 & Canvas2D renderers for the hero orb
│   ├── orb.vert.glsl          # Hero orb vertex shader
│   ├── orb.frag.glsl          # Hero orb fragment shader
│   ├── EventsOverview.tsx     # Interactive stacked event cards section
│   ├── ExecutionOverview.tsx  # Execution overview section
│   ├── FeatureBackdrop.tsx    # Dynamic glass-rib & glow backdrop
│   ├── index.css              # Base tokens, header, hero, and orb layout styles
│   └── feature-screens.css    # Events, Execution, and dynamic rib backdrop styles
├── package.json
├── tsconfig.json
└── vite.config.ts
```
