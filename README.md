# COST COMMAND 4.0

Engineering the Economics. A static, independent coursework guide for cost management fundamentals, cost estimating, and risk and contingency assessment.

## Run locally

Run `python3 -m http.server 8000` at the repository root and open `http://localhost:8000/`. The site uses native browser modules, MathML, CSS and SVG. Calculation inputs and imported CSVs stay in the browser.

## Test and publish

Run `npm test` for the deterministic calculations and dataset checks. Use `python3 tests/browser.py` for the Chromium checks, with Python Playwright and Chromium installed. Set `CHROMIUM_PATH` when using a system or standalone Chromium executable.

GitHub Pages serves the root of `main` directly. Assets use relative URLs and lessons use stable hash links. To recover the previous release, use branch `backup/pre-v4`.

## Layout

- `content/` contains the lesson blocks, glossary and shared example data.
- `scripts/app.js` handles page startup and view changes. `course.js` defines the route map, `course-view.js` renders lessons and overviews, and `reference-dialog.js` runs the study tools.
- `scripts/math.js` runs the worksheet calculations. `scripts/visuals.js` renders shared charts, tables and equations. The activity-specific rendering and browser state live in `scripts/instruments/`.
- `styles/site.css` contains the site shell and loads the lesson, instrument and Cost Builder styles.
- `assets/` contains the local branding and conceptual industrial scenes.
- Cost Builder loads its 3D model when the viewer approaches the viewport. Its local Three.js dependency is licensed under MIT in `scripts/vendor/`. A static preview and the same cost controls are available without WebGL 2. Motion follows the system preference.
- The refinery, excavator and ERP decision-room scenes also load near the viewport through `scripts/scenes.js`. Their previews are local and their lesson controls work with reduced motion or without WebGL 2.

The industrial scenes are conceptual. The project is an independent study guide.
