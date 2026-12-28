# Studio site implementation plan

**Goal:** a one-page site for a placeholder studio, "Marl", whose hero turns a hand sketch into a finished room.
**Architecture:** Blender scripts in `render/` make the images and export the visible edges as strokes. `site/` is static HTML, CSS and JS that uses them.
**Spec:** `2026-12-27-studio-site-design.md`

- [x] 1. `render/scenes.py`: three rooms, four material close-ups. Hero in landscape and portrait, each with strokes and per-material layers.
- [x] 2. `site/index.html`, `site/style.css`, `site/main.js`: header, hero, three projects, materials, studio, process, enquiry, footer.
- [x] 3. `tests/check.js`: no sideways scroll at 360/700/1440; hero reaches the finished room; reduced motion and no-JS show the finished room; materials work by keyboard; form reports empty and bad fields, and never claims to have sent.
- [x] 4. Look at screenshots, fix, publish privately.

**Review focus:** fast scroll or resize mid-hero; reload partway down; slow images; bad email; long text in fields.
