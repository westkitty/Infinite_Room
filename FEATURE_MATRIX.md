# Feature matrix

| Capability | Status | Verification | Notes |
| --- | --- | --- | --- |
| Human-scale Victorian study | Ready | Open the game at scale 1 | Sunlit room, miniature self-model, moths, dust, cabinet |
| Miniature inhabited model | Ready | Select **MODEL** or scale inward once | Clock tower, warm windows, moving residents, lantern curiosity |
| Carpet-fibre landscape | Ready | Select **CARPET** | Procedural wool terrain, drifting moth, buried watch, weather-seed |
| Pocket-watch civilization | Ready | Select **WATCH** | Rotating gears, jeweled pivot, tiny citizens, lost-minute gear |
| Crystal ornament | Ready | Select **CRYSTAL** | Glass sphere, refracted facets, prism moths, wing curiosity |
| Microscopic pigment universe | Ready | Select **PIGMENT**, then **LOOK UP** | Bounded living cosmos and six visible nested scale anchors to the study |
| Continuous scale traversal | Ready | Scrub the range, scroll, use scale stops, or click/tap the centered anchor | Live range scrubbing, matched-anchor zoom, alpha-correct scene substitution, scene-tinted HUD/lens bloom, depth-aware ambient parallax, and a restrained mouse/pen hover ring/cursor cue; no loading screen |
| Return to the original room | Ready | Use **LARGER**, select **STUDY**, or **RETURN TO STUDY** | Directly available from every scale |
| Field curiosities and study exhibition | Ready | Collect with the field tag or **E**, then open **EXHIBITION** or return to the room | Six finds persist in local storage and render in the original room's cabinet; the exhibition uses authored vector marks, reveals each found object's field description, and reports device-save versus session-only state |
| Photography and field journal | Ready | Use the camera button or **P**, then open **EXHIBITION** | Stores up to eight local photographs; if browser storage rejects a write, the image remains for the current visit and is not falsely reported as persisted |
| Six distinct generated soundscapes | Ready | Enable **SOUND** after a user gesture | Web Audio oscillators/noise, tuned by scale; no external audio files |
| Static hosting | Ready | Run the README preview command or Pages workflow | No dependencies, build step, or network-hosted assets |
| Responsive controls and keyboard access | Ready | Check wide and narrow viewports; operate scale rail and shortcuts | Touch-specific hints, 40–42px mobile toolbar targets, higher-contrast scale/archive microcopy, bounded canvas pixel budget, low-power effect tiers, hidden-tab render pause, reduced-motion support, pointer controls, native range with live scale text, dialog, status announcements |
| Automated validation | Ready | `node --check app.js`, `node tests/runtime_smoke.js`, and `python3 -m unittest discover -s tests -v` | Source/repository checks plus a dependency-free DOM/Canvas-shim smoke through actual event handlers; not a real-browser substitute |

The six authored scenes are fixed in number. Their recursive visual representation is intentionally bounded rather than allocating geometry indefinitely.
