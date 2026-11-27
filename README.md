# COST COMMAND 4.0

Engineering the Economics. A static, independent coursework guide for cost management fundamentals, cost estimating, and risk and contingency assessment.

## Run locally

Run `python3 -m http.server 8000` at the repository root and open `http://localhost:8000/`. The site uses native browser modules, MathML, CSS and SVG. Calculation inputs and imported CSVs stay in the browser.

## Test and publish

Run `npm test` for the deterministic calculations and dataset checks. Use `python3 tests/browser.py` for the Chromium checks, with Python Playwright and Chromium installed. Set `CHROMIUM_PATH` when using a system or standalone Chromium executable.

GitHub Pages serves the root of `main` directly. Assets use relative URLs and lessons use stable hash links. To recover the previous release, use branch `backup/pre-v4`.

## Layout

- `content/` contains the topic sequence, lesson blocks and glossary.
- `scripts/` contains routing, worksheet mathematics, instruments and chart rendering.
- `styles/` contains the shell, responsive layouts and lesson styling.
- `assets/` contains the local branding and conceptual industrial scenes.
- Cost Builder loads its 3D model when the viewer approaches the viewport. Its local Three.js dependency is licensed under MIT in `scripts/vendor/`. A static preview and the same cost controls are available without WebGL 2. Motion follows the system preference.

The industrial scenes are conceptual. The project is an independent study guide.
