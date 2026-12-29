# PixelForge

**A data-driven pixel art studio.** Create, edit, render and animate sprites from structured pixel matrices.

PixelForge treats the pixel matrix as the source of truth. The image is a deterministic rendering of that data, which makes sprites predictable, editable, testable and suitable for frame-by-frame animation.

## Current features

- 32×32 starter cat sprite with closed-mouth and open-mouth frames
- Two-frame timeline with frame selection and playback preview
- Canvas renderer with transparency checkerboard and optional pixel grid
- Click-to-paint editing on the selected frame
- Versioned, self-contained PixelForge JSON protocol with dimensions, palette and all frames
- JSON clipboard workflow: copy a complete sprite document or paste/import one with its own palette
- JSON import and export, preserving all frames
- Native-resolution transparent PNG export of the selected frame
- Matrix data inspector with copy-to-clipboard and paste/apply workflow for plain-text pixel rows
- Responsive editor interface with system-aware light/dark themes and a persistent appearance preference

## Tech stack

- React + TypeScript
- Vite
- HTML Canvas
- Vitest
- Lucide icons
- Vercel

## Getting started

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run typecheck
npm run test
npm run build
```

## Deploy to Vercel

The Vercel project is linked to `jonathanmribeiro/pixel-forge` and deploys from `main`. It uses `npm run build` and `dist` as the output directory. No environment variables or backend services are required for the first milestone.

## Documentation

- [Architecture](docs/architecture.md)
- [Roadmap](docs/roadmap.md)

## Project principle

**The matrix is the asset. The canvas is the preview.**
