# Quality and validation evidence

Date: 2026-12-09
Project: **A ROOM CONTAINS INFINITY — Field Edition**

## Current pass — baseline and final review

This follow-up began on clean revision `23eff2520b4b950a861ef18776d282f03f15fc18` of `arena/593af4a4-infinite-room`. A fresh 25-dimension baseline was scored from that current game before implementation (UI 13, WOW 13, backend/client-runtime 14, assets 15, UX 14): **69/100, 2.76/4**. Adversarial rescore after the selected portfolio: **72/100, 2.88/4** (UI 14, WOW 15, backend/client-runtime 14, assets 15, UX 14). The three scored improvements are UI responsive/adaptive quality (2→3), WOW meaningful reactivity (2→3), and WOW discovery/surprise (2→3); remaining dimensions stay at their baseline scores. The full baseline and final rationale are in [QUALITY_REVIEW.md](QUALITY_REVIEW.md).

This pass's 72/100 uses the same rubric as its 69/100 baseline. It is **not a numeric comparison** with the earlier 75/100 snapshot below, which used different dimension definitions and lacked a scored baseline before its bundled interventions. No pre-template score is inferred.

Portfolio and evidence:

- **LOOK UP:** the existing six layers now unfold from pigment toward the original study over 1.7 seconds; responsive geometry and Canvas-measured label widths adapt to viewport, with short-portrait control placement; reduced motion resolves all layers immediately. The button state follows the reveal.
- **Collected curiosities:** each original collectible is hidden by its production renderer after its matching discovery is recorded; it remains in the cabinet/exhibition. Six corresponding Canvas regions changed in same-time before/after raster comparisons.
- **Render hygiene:** nested-layer geometry/label descriptors are immutable data outside the animation loop; reveal uses a fixed six-item loop and bounded progress.
- `node --check app.js`, `node --check tests/runtime_smoke.js`, `node tests/runtime_smoke.js`, `python3 -m unittest discover -s tests -v`, and `git diff --check` passed. Python ran 14 tests; 13 passed and the optional YAML parser test skipped because Ruby/Psych is unavailable.
- Runtime smoke verifies initial/intermediate/complete reveal, button `aria-pressed` and progress label, full-label bounds on desktop, six-label bounds and a 9px CSS minimum at 390×844, 320×568, and short landscape 568×320, reduced-motion immediate completion, and presence/absence of the pigment pickup's Canvas glow before/after collection, in addition to navigation, photo, archive, persistence, return, and visibility flows.
- `node /tmp/infinite-room-dom/check-game-final.js` completed six-scale traversal, scale scrubbing, two photographs, archive, return, and storage with `errors: []`.
- Canvas raster harness rendered six authored scenes and five midpoint transitions; LOOK UP states were reviewed at 1600×900 and view-sized 390×844, 320×568, and 768×1024. A crop verified pigment removal and same-time pixel comparisons verified all six source-world collectibles. These are sandbox Canvas stills, not a browser capture, frame-rate benchmark, or physical-device test.
- **Unverified:** no browser binary is installed. Live CSS overlay composition, actual touch/keyboard behavior, screen-reader announcements, contrast, generated audio output, sustained performance, and deployed Pages behavior still require real-browser/device review.

## Earlier pass validation and score snapshot

From the repository root:

```sh
node --check app.js
node --check tests/runtime_smoke.js
node tests/runtime_smoke.js
python3 -m unittest discover -s tests -v
git diff --check
```

**Earlier-pass result:** all listed checks passed in the worktree at that time. The Python suite ran 14 tests: 13 passed, and the optional YAML syntax test was skipped because Ruby/Psych was unavailable. `tests/runtime_smoke.js` runs the shipped IIFE against a dependency-free DOM/Canvas shim. It checks the active relic mark at two scales, anchor hover/click, all six stops, LOOK UP, collection and exhibition descriptions, successful persistence, malformed-save recovery, photography, storage-write failure feedback and exhibition status, return-to-study, and exact render-loop pause/resume scheduling when the document is hidden/visible. This exercises production event paths; it is not a real-browser rendering or assistive-technology test.

Additional local checks:

- `node /tmp/infinite-room-dom/check-game-final.js` traversed all six stops, live-scrubbed across scales, activated LOOK UP, collected a curiosity, captured landscape and portrait photos, opened the exhibition, resized to portrait, returned to the study, and reported `errors: []`.
- A temporary `@napi-rs/canvas` renderer produced static 1600×900 frames for all six scenes and five midpoint transitions, at full and lower detail. Latest full-detail draw times were 22, 6, 8, 8, 2, and 7 ms in scene order; lower-detail times were 10, 7, 7, 8, 4, and 6 ms. Timings varied between runs; the first study frame was occasionally slower. These are sandbox still-frame costs, **not FPS, frame-pacing, or device benchmarks**.
- All six scene frames and transition samples in both detail modes were visually reviewed. The six authored archive marks and an anchor-hover preview were also reviewed. Generated previews and temporary dependencies stayed outside the repository.
- The existing local static preview returned HTTP 200 for both `/` and `/app.js`.
- A real browser could not be launched: Playwright Chromium lacks `libnspr4.so`, and no system browser is installed. Browser typography/layout, touch behavior, actual audio, screen-reader interaction, sustained performance, and deployed Pages behavior remain unverified.

## Earlier-pass 25-dimension scorecard — historical final snapshot

Rubric: **0** absent/broken; **1** weak; **2** functional with significant gaps; **3** strong, with bounded known uncertainty; **4** exceptional for this scope. Confidence describes the evidence, not the score. `H` means directly exercised or source-verifiable, `M` means supported but missing a real-browser/device check, and `L` means weak evidence. This is a static browser game, not a service: there is no server/API/database to score or claim as newly implemented. The client-runtime category covers the existing rendering, state, persistence, audio, and validation systems only.

**Earlier-pass baseline limitation:** at the time this historical scorecard was written, no 25-dimension score existed before the bundled game/UI/runtime/documentation work. The initial repository commit (`10cc1d1`) is a starter-template commit, not an untouched game baseline. That earlier scorecard therefore records **NR (not recorded)** for every baseline and **N/A** deltas; its final mean below is not an uplift claim. The separate current follow-up in this file and `QUALITY_REVIEW.md` records a new baseline from `23eff252` before its own implementation and an adversarial final score using the same pass-specific rubric.

| # | Area | Dimension | Baseline | Final / confidence | Evidence and remaining limit |
| ---: | --- | --- | :---: | :---: | --- |
| 1 | UI | Scene and HUD hierarchy | NR | **3 / M** | Scene introduction, field index, canvas, tools, and scale dock are organized in `index.html`; six static renders were reviewed, but live browser composition is unverified. |
| 2 | UI | Compact typography and contrast | NR | **3 / M** | Small labels and archive notes gained size/contrast in `styles.css`; no measured color-contrast audit or browser typography review. |
| 3 | UI | Scale wayfinding and state visibility | NR | **3 / H** | Named stops, scale readout, live range text, current position, instructions, and limits; all six stops exercised by the runtime smoke. |
| 4 | UI | Interaction feedback | NR | **3 / H** | Anchor hover ring/cursor, transition caption, collection/photo toast, and active relic mark; hover/click and mark changes exercised in the shim. |
| 5 | UI | Responsive and touch affordances | NR | **3 / M** | Narrow/short viewport rules, safe-area handling, touch hints, 40–42px toolbar targets, DPR/detail tiers; no real device/browser validation. |
| 6 | WOW | Distinct recursive-world identity | NR | **3 / H** | Keeps the Victorian study, self-model, six authored scales, and return loop; names and renderers are guarded by source tests. |
| 7 | WOW | Continuous scale transition | NR | **3 / M** | Matched anchors and continuous interpolation are source-checked; five midpoint transitions were raster-reviewed, not browser-animated. |
| 8 | WOW | Environmental storytelling | NR | **3 / M** | Each world has its own description, caption, instruction, inhabitants, palette, and curiosity in `app.js`; scene renders reviewed. |
| 9 | WOW | Discovery and reward loop | NR | **3 / H** | Six curiosities, authored vector marks, collection feedback, field descriptions, cabinet, and photo journal; exercised in runtime and DOM smokes. |
| 10 | WOW | Meaningful upward reveal | NR | **3 / M** | Bounded six-layer LOOK UP composition returns visually to the study; control/caption path tested, but no real-browser review. |
| 11 | Client runtime | Event-path reliability | NR | **3 / M** | Node smoke plus Canvas-backed DOM traversal completed with no reported JS errors; browser-only failures remain possible. |
| 12 | Client runtime | Persistence accuracy and fallback | NR | **3 / H** | Validates stored data; successful saves and failed writes are distinct; toast and exhibition status report session-only state. Runtime assertions cover both outcomes. |
| 13 | Client runtime | Render budgeting | NR | **3 / M** | Device-pixel budget, bounded effects, low-detail tiers, hidden-tab pause, and still-render timings; no FPS/device benchmark. |
| 14 | Client runtime | Audio and lifecycle | NR | **2 / M** | Local Web Audio, user-gesture setup, scene mood, and suspension logic exist; actual audio output was not exercised because the smoke has no AudioContext. |
| 15 | Client runtime | Regression and CI safeguards | NR | **3 / M** | Node syntax/runtime smoke plus 14 Python tests; optional YAML parser unavailable and no remote CI result is claimed here. |
| 16 | Assets | Six authored environment illustrations | NR | **3 / M** | Six scene renderers and distinct hand-authored compositions; all six static scene frames were reviewed, not browser captures. |
| 17 | Assets | Coherent visual language | NR | **3 / M** | Shared materials/transition treatment, restrained palette, scene-specific light, and matching exhibition marks; partly subjective raster review. |
| 18 | Assets | Provenance and runtime dependencies | NR | **4 / H** | No network-hosted assets, package install, or third-party runtime dependency; visuals/audio are local Canvas, SVG, CSS, and Web Audio. |
| 19 | Assets | Discovery/archive asset integration | NR | **3 / M** | Six authored SVG marks are reused in the discovery HUD and cabinet; DOM assertions and a separate mark preview reviewed. |
| 20 | Assets | Device-aware visual cost | NR | **3 / M** | Procedural count reductions and Canvas backing-pixel caps; lower-detail renders completed, with no physical-device measurements. |
| 21 | UX | Navigation and input parity | NR | **3 / H** | Range, stops, step controls, scroll, drag, keyboard, anchor, collect/photo shortcuts, and return are present; principal paths exercised. |
| 22 | UX | Semantics, motion, and assistive affordances | NR | **3 / M** | Landmark/labels, native range, status announcements, skip link, reduced-motion handling, and touch guidance are source-tested; no AT audit. |
| 23 | UX | Error clarity and recovery | NR | **3 / H** | Storage failure remains session-only and is shown in both toast and exhibition; camera failure has a fallback; storage paths tested. |
| 24 | UX | Orientation and onboarding | NR | **3 / M** | Scene instructions, hints, names, and non-gated traversal orient the player without a tutorial wall; clarity not user-tested. |
| 25 | UX | Collection continuity and return | NR | **3 / H** | Discoveries/photos persist when available, cap is visible, and return works from the final scale and exhibition; smoke checks both paths. |

**Final snapshot:** 75/100 = **3.00/4 average** across these 25 dimensions. It is a current-state assessment only. There is no defensible numeric score delta without the missing pre-intervention baseline.

## Earlier-pass intervention ledger

This ledger covers changes integrated by the historical `23eff252` snapshot. The current follow-up interventions are listed in `QUALITY_REVIEW.md` and the summary at the top of this file.

| Intervention | Integrated change | Evidence | Protected capability / limitation |
| --- | --- | --- | --- |
| Recursive scale continuity | Six authored worlds retain their names, matched center anchors, continuous scrub/navigation, bounded transitions, and direct return to the study. | Source assertions, six-scale runtime traversal, five midpoint raster samples, six scene renders. | Preserves direct access/no unlock gates; raster output is not an animated-browser check. |
| World material and atmosphere | Cached material-grain patterns, scene-tinted transition light, parallax motes, restrained reflections, and bounded pickup effects finish the existing Canvas scenes. | Six scene and midpoint renders reviewed at full and lower detail; bounded effect and material source tests. | Preserves authored scene content; still-render timings are not performance guarantees. |
| Render/lifecycle resilience | Device-aware backing-pixel caps, lower-cost tiers, reduced-motion handling, and hidden-tab render/audio suspension. | Node lifecycle assertions; Canvas renders at both detail tiers; source checks. | Keeps traversal/input intact under reduced motion and low-detail modes; physical devices untested. |
| Discovery-to-study loop | Six existing curiosities feed collection feedback, the miniature cabinet, authored SVG exhibition marks, field descriptions, and an eight-photo journal. | Runtime smoke collects/archives/photos; separate DOM smoke reports one curiosity and two photos; vector previews reviewed. | Preserves all six curiosities and non-gated worlds; browser appearance remains unverified. |
| Honest storage outcomes | Failed writes are caught; finds/photos remain available for the session; toast and archive status distinguish saved from session-only data. | Runtime smoke checks stored values, storage failure, toast, and exhibition status. | No fake “saved” confirmation; session data is not promised to survive reload. |
| Input and compact-screen clarity | Hover identifies the anchor for mouse/pen, touch retains tap, scale controls remain native/semantic, touch hints and toolbar targets remain available, and compact microcopy is more legible. | DOM smoke checks anchor paths; Python source checks cover controls, responsive rules, and semantics. | No hover dependency for touch; actual device layout and assistive-technology behavior unverified. |
| Regression evidence and handoff | Dependency-free Node smoke, Python repository suite, Node 22 workflow step, and updated README/feature/state/evidence notes. | Local checks above; workflow source reviewed. | No remote Actions run or deployment result is claimed unless checked after push. |

## Protected-capability regression check

- [x] Original genre and premise remain a recursive-scale exploration game, not a lore page or menu mockup.
- [x] Six authored worlds, their labels, renderer paths, curiosities, and continuous navigation remain present.
- [x] Scale rail, direct stops, scroll, keyboard, pan/drag, anchor navigation, LOOK UP, and RETURN TO STUDY remain wired.
- [x] Collection, study cabinet, exhibition, camera, eight-photo journal, generated sound, and local persistence remain present.
- [x] The app remains dependency-free at runtime with no external asset fetch requirement.
- [x] Touch guidance, responsive CSS, motion preference, and render-cost guards remain present.
- [ ] Full browser/device/assistive-technology validation remains open because the browser could not launch.

## Browser review still needed

Use the local preview command in [README.md](README.md), then verify in a real browser:

- [ ] The study opens as a detailed sunlit room containing its miniature self-model.
- [ ] All six named environments render through scale stops and matched-anchor navigation.
- [ ] Scrubbing, dragging, scrolling, direct stops, and return remain responsive without a loading screen.
- [ ] Each curiosity can be found, collected, and carried into the cabinet; storage-failure wording matches the archive status.
- [ ] Landscape and portrait photographs keep the intended composition and reappear after reload when storage is available.
- [ ] LOOK UP reveals the nested worlds and recognizable original study.
- [ ] Sound begins after interaction, changes by world, and suspends/resumes correctly.
- [ ] Narrow/short screens, keyboard focus, screen reader labels, reduced motion, contrast, and actual touch input behave correctly.

No deployed URL, manual browser result, remote CI result, or real-device performance claim is made by this file.
