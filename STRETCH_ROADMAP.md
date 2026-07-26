# Stretch Feature Roadmap

Features planned beyond the MVP prototype. **Not implemented yet.**

| # | Feature | Feasibility | Notes |
|---|---------|-------------|-------|
| 1 | **Draggable manual fold interaction** | Medium | Raycast to corner vertices, drag along crease axis, snap to discrete angles. No physics — snap targets per step. UX-heavy but fits the morph-target model. |
| 2 | **Mistake detection / snap-back** | Medium | Compare live vertex positions to target step within a tolerance threshold; on release outside tolerance, animate back to last valid shape over ~400ms. |
| 3 | **Crease pattern 2D/3D toggle** | High | SVG crease diagram synced to `currentStep`; toggle overlays on the 3D canvas or side panel. Data lives alongside fold states as 2D line segments. |
| 4 | **Custom paper color/texture picker** | High | Zustand material state → swap `meshStandardMaterial` color or load a paper texture. Minimal scene changes. |
| 5 | **Multiple models / selectable library** | High | Generalize `OrigamiModel` registry; each model ships its own `steps[]` + position buffers. UI: model picker dropdown. |
| 6 | **AR "fold along" camera mode** | Low–Medium | WebXR `immersive-ar` session on supported mobile browsers. Significant device QA; fallback to standard 3D on desktop. |
| 7 | **Save/share image or video** | Medium | Image: `canvas.toDataURL()` or `preserveDrawingBuffer` export. Video: `MediaRecorder` on the R3F canvas stream during playback. |
| 8 | **Community gallery / backend** | Low (for MVP scope) | Requires auth, cloud storage, moderation pipeline. Separate product surface from the tutorial core. |

## Suggested build order

1. Paper color picker (quick win, visible polish)
2. Crease pattern toggle (high teaching value)
3. Model library (scales content without new architecture)
4. Manual drag fold (core interaction upgrade)
5. Mistake detection (depends on #4)
6. Save/share export
7. AR mode
8. Community backend
