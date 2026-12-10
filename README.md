# A ROOM CONTAINS INFINITY

**A seamless, recursive-scale exploration game in one sunlit Victorian study.** Follow the miniature house into a miniature neighborhood, descend through a landscape of carpet fibres, cross a clockwork civilization, enter a glass ornament, and find a living universe inside a grain of pigment.

No puzzles, keys, or locked rooms: scale is available from the first moment. Six authored environments are connected by matched visual anchors and continuous, animated camera-scale transitions. In the final world, **LOOK UP** unfolds the bounded six-layer return from pigment to the original study; its labels and composition adapt to portrait/short screens, and reduced-motion settings reveal the complete view immediately.

## Run it

The game is a dependency-free static site: HTML, CSS, Canvas 2D, Web Audio, and browser storage. From the repository root:

```sh
python3 -m http.server --bind 0.0.0.0 8000
```

Open <http://localhost:8000/>. There is no build step, package installation, network asset, or account requirement. Ambient audio is synthesized locally and starts after the first user gesture, as required by browser audio policies.

## Explore

| Input | Action |
| --- | --- |
| **Scroll** | Change scale continuously, moving through the six authored worlds |
| **Scale rail** | Scrub between worlds or select any of the six stops directly |
| **LARGER ↑ / SMALLER ↓** | Move one scale at a time |
| **Bright center anchor** | Click or tap to follow the next world inward; mouse/pen hover reveals a focus ring and zoom cursor |
| **Drag the scene** | Look around; **W A S D** also pans the view |
| **E** or the gold field-curiosity tag | Collect the current world’s curiosity without a puzzle |
| **P** or the camera button | Photograph the current view into the field journal |
| **U** in the pigment universe | Look up through the nested scales and recognize the study |
| **RETURN TO STUDY** | Traverse back to the original room from anywhere |
| **SOUND** | Toggle the environment-specific generated soundscape |
| **EXHIBITION** | Open the persistent collection and field-photo journal |

Collected curiosities persist in local storage and appear as hand-drawn relics in the miniature cabinet inside the original study; each original curiosity disappears from its source world when collected. The exhibition uses a matching set of authored vector marks; each discovered card reveals the object's existing field description. The journal keeps up to eight photographs on this device. If browser storage is unavailable, the current session still works, the toast explains that the find or photo is session-only, and the exhibition status switches to match. All six curiosities remain visible in the exhibition; nothing is gated.

## The six scales

1. **The study** — carved walnut, afternoon window light, books, dust motes, and a miniature study nested inside the miniature house.
2. **The model village** — a lived-in architectural miniature, with cobbled lanes, warm windows, a turning clock tower, and tiny residents.
3. **A country of thread** — carpet pile made into a wool-and-velvet landscape, with swaying fibres, dew, and a buried brass watch.
4. **The watch within** — a rotating pocket-watch mechanism and its tiny brass civilization, built around a blue jeweled pivot.
5. **The glass orchard** — a refracted crystal valley inside a glass ornament, visited by luminous prism moths.
6. **A universe in dust** — a bounded, animated microscopic cosmos inside a pigment grain; look upward to see six nested scale anchors returning to the study.

Each world has its own palette, inhabitants, ambient motion, synthesized sound bed, and discoverable curiosity. The environments are authored scenes rather than unbounded procedural geometry. The Canvas renderer adds reusable material-grain tiles, scene-specific atmospheric light and transition tint, depth-aware mote parallax, and slowly shifting crystal reflections. It scales its backing resolution to a device-pixel budget, reduces decorative detail on low-power/mobile viewports, pauses its render loop while the page is hidden, and honors reduced-motion preferences without gating traversal. Scale labels, archive notes, and compact UI microcopy keep stronger contrast and readable sizes on narrow and short screens; LOOK UP also compresses the return path and moves its control on short portrait screens.

## Validation

```sh
node --check app.js
node --check tests/runtime_smoke.js
node tests/runtime_smoke.js
python3 -m unittest discover -s tests -v
```

`tests/runtime_smoke.js` executes the shipped game code with a dependency-free DOM/Canvas shim and checks anchor hover/click, all six stops, staged LOOK UP labels/progress and portrait/short-landscape bounds, reduced-motion completion, source-world removal after collection, exhibition content, photography, save-status accuracy after storage failures, return-to-study, and visibility lifecycle. It tests production event paths but does not replace a real-browser rendering review. The manual browser check is still to verify each stop, its anchor transition, the curiosity/archive, photographs, the upward signature moment, and **RETURN TO STUDY**. Saved discoveries and photographs intentionally belong to the current browser profile.

## Project notes

- [Feature matrix](FEATURE_MATRIX.md) records what is implemented and validated.
- [Evidence](EVIDENCE.md) records repeatable local checks and scorecards.
- [Quality review](QUALITY_REVIEW.md) records this pass's pre-edit baseline, portfolio, and adversarial rescore.
- [Project state](PROJECT_STATE.md) records the current handoff and open work.
- The existing GitHub Pages workflow can publish this static site as-is.

This project retains the original repository’s MIT license and copyright notice.
