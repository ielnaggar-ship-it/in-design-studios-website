# IN Design Studios website

One-page website for Inspired Narratives (IN Design Studios), Fifth Settlement, New Cairo.

- `site/` is the finished website. Upload this folder to any web host.
- `brand/` holds the logo symbol.
- `source-photos/` holds the original project images.
- `archive/` holds earlier versions of the site.
- `build/` holds the scripts that write `site/index.html` and `site/main.js`. Run `python build/build3.py` from this folder (needs Pillow and fonttools).
- `tests/` holds the browser checks. Run `node tests/check.js` (needs Playwright).

The live website is served by GitHub Pages from the `gh-pages` branch, which holds a copy of `site/`. After changing `site/`, copy it to that branch to put the change online.
