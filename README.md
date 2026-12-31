# Isorropia Quest Engine (OSS edition)

**Early prototype, v0.10.0.** A teacher-oriented browser-based editor for building educational adventure games, maintained by Isorropia Frontistirio in Greece. This independent engine is intended for genuine reuse and community contributions, not as the source distribution of any existing commercial game.

## Run locally

Download the source and open `Quest-Studio.html` in a recent browser, or open `index.html` from the extracted folder. No account, payment, API key, installation or internet connection is required. The UI is currently in Greek. Use the included technical demonstration projects or create a blank project; export the authored game as standalone HTML or save its data as JSON. Teachers can import student progress files and export spreadsheets. Progress stays local until a learner intentionally exports or shares it.

## What the engine offers

- Story, character, chapter and mission authoring; custom images (supplied by the user), scene and map hotspots, branching dialogue, inventory, crafting and unlock rules.
- Interactive tasks including discovery, ordering, matching, assembly, number entry, maps, graphs and simple simulations.
- Multi-part numeric and textual exercises, variable sets, dependent formulas, multiple attempts, progressive hints and rubric-based manual grading.
- Learning objectives, feedback, optional textbook references, and learner progress files for teacher review.
- Lightweight renderer with procedural placeholder graphics, no runtime third-party services. The built-in minimal fixtures are for demonstration/testing only.

## Development and verification

Run `node build.cjs` to regenerate the standalone studio. Run `node --test tests/*.test.cjs` for the core rules and assessment tests. All 22 passed on this candidate snapshot. Optional browser integration tests in `tests/` require Playwright and a functioning Chromium installation (set `CHROMIUM_PATH` if needed). The browser tests could not be rerun on this stripped snapshot because the available browser executable was missing; mobile/offline validation of this edition remains pending. Earlier private-edition tests do not count as validation of this snapshot.

The project is at prototype maturity, with no claimed external adoption, production readiness or independent pedagogical validation. See [ROADMAP.md](ROADMAP.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/PROJECT_FORMAT.md](docs/PROJECT_FORMAT.md).

## License and intellectual property

The generic source in this repository is made available under the Mozilla Public License 2.0 (MPL-2.0), see [LICENSE](LICENSE). MPL permits use, modification and commercial distribution subject to its conditions; modifications to distributed covered files must remain available under MPL. Independently authored files can be distributed under other terms in accordance with MPL. This repository does not grant rights to the Physics Quest: The Lost Minds or Physics Quest Junior games, their original art, characters, full stories, lesson banks, audio, levels, names or trademarks. No private game project or artwork is included. User-authored game data and user-imported assets are separate from the engine source; this license notice does not grant rights to those independent materials. The engine is packaged as source and generated HTML; when redistributing an exported player, preserve its MPL notice and comply with the license for the embedded engine code (including access to corresponding covered source). Keep proprietary data and code in separate files where feasible.

Do not submit student records, API credentials, private game source or third-party assets without redistribution permission. The software is provided without warranty as specified in the license.
