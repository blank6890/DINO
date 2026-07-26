# Origami Tutorial — Paper Crane Prototype

Interactive 3D origami tutorial built with React, react-three-fiber, and Zustand.

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Inspect fold shapes (dev)

```bash
node scripts/inspect-shapes.mjs
```

## MVP features

- 6-step paper crane with procedural placeholder geometry
- Orbit controls (drag / scroll)
- Animated fold transitions (Next / Previous, ~800ms ease-in-out)
- Step progress + clickable step list
- Play / Pause + scrub for the current fold transition
- Ghost overlay showing the target fold shape

## Stretch roadmap

See `STRETCH_ROADMAP.md` for planned features beyond the MVP.
