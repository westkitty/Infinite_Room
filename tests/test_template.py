"""Validate the static exploration game and its repository workflows."""

import json
import re
import shutil
import subprocess
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = ".github/workflows/pages.yml"
VALIDATE = ".github/workflows/validate.yml"
ISSUES = ".github/ISSUE_TEMPLATE"
REQUIRED_FILES = (
    "README.md", "CONTRIBUTING.md", "SECURITY.md", "PROJECT_STATE.md",
    "FEATURE_MATRIX.md", "EVIDENCE.md", "QUALITY_REVIEW.md", "LICENSE", ".gitignore", ".nojekyll",
    "index.html", "styles.css", "app.js", PAGES, VALIDATE,
    ".github/PULL_REQUEST_TEMPLATE.md", ".github/RELEASE_CHECKLIST.md",
    f"{ISSUES}/config.yml", f"{ISSUES}/bug.yml", f"{ISSUES}/feature.yml",
    "docs/DEPLOYMENT.md", "docs/GITHUB_PROJECTS.md", "tests/test_template.py",
    "tests/runtime_smoke.js",
)
YAML_FILES = tuple(path for path in REQUIRED_FILES if path.endswith(".yml"))
SCENES = (
    "The study", "The model village", "A country of thread", "The watch within",
    "The glass orchard", "A universe in dust",
)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.text = []

    def handle_starttag(self, tag, attrs):
        self.tags.setdefault(tag, []).append(dict(attrs))

    def handle_data(self, data):
        self.text.append(data)


class ExplorationGameTests(unittest.TestCase):
    def test_required_files(self):
        for path in REQUIRED_FILES:
            with self.subTest(path=path):
                self.assertTrue((ROOT / path).is_file(), path)

    def test_required_directories(self):
        for path in (".github", ".github/workflows", ISSUES, "docs", "tests"):
            with self.subTest(path=path):
                self.assertTrue((ROOT / path).is_dir(), path)

    def parse_page(self):
        page = PageParser()
        page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        return page

    def test_page_landmark_viewport_and_game_identity(self):
        page = self.parse_page()
        self.assertEqual(len(page.tags.get("main", [])), 1)
        viewports = [
            tag.get("content", "") for tag in page.tags.get("meta", [])
            if tag.get("name") == "viewport"
        ]
        self.assertTrue(any("width=device-width" in viewport for viewport in viewports))
        titles = [" ".join(page.text), (ROOT / "index.html").read_text(encoding="utf-8")]
        self.assertTrue(any("A ROOM CONTAINS INFINITY" in title for title in titles))
        self.assertFalse(any("<PROJECT_NAME>" in title or "Static starter preview" in title for title in titles))

    def test_local_assets_and_canvas(self):
        page = self.parse_page()
        styles = {
            tag.get("href") for tag in page.tags.get("link", [])
            if tag.get("rel") == "stylesheet"
        }
        scripts = {tag.get("src") for tag in page.tags.get("script", [])}
        canvases = page.tags.get("canvas", [])
        self.assertTrue(styles & {"styles.css", "./styles.css"})
        self.assertTrue(scripts & {"app.js", "./app.js"})
        self.assertTrue(any(tag.get("id") == "world" for tag in canvases))

    def test_controls_include_scale_collect_photo_archive_and_return(self):
        page = self.parse_page()
        ids = {
            attrs.get("id")
            for elements in page.tags.values()
            for attrs in elements
            if attrs.get("id")
        }
        for identifier in (
            "scale-controls", "scale-range", "larger-button", "smaller-button",
            "discovery-button", "camera-button", "archive-button", "archive-dialog",
            "return-button", "look-up-button", "sound-toggle", "archive-storage-status",
        ):
            with self.subTest(identifier=identifier):
                self.assertIn(identifier, ids)
        stops = [
            attrs for elements in page.tags.values() for attrs in elements
            if "scale-stop" in attrs.get("class", "").split()
        ]
        self.assertEqual(len(stops), 6)
        ranges = [attrs for attrs in page.tags.get("input", []) if attrs.get("type") == "range"]
        self.assertTrue(any(attrs.get("step") == "0.01" for attrs in ranges))
        self.assertTrue(any("aria-valuetext" in attrs for attrs in ranges))
        archive = next(attrs for elements in page.tags.values() for attrs in elements if attrs.get("id") == "archive-button")
        self.assertEqual(archive.get("aria-label"), "Open the field exhibition")

    def test_all_six_authored_environments_and_matched_transition(self):
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        for scene in SCENES:
            with self.subTest(scene=scene):
                self.assertIn(f'name: "{scene}"', source)
        for renderer in (
            "drawStudy", "drawModelWorld", "drawCarpetWorld", "drawWatchWorld",
            "drawCrystalWorld", "drawPigmentWorld",
        ):
            with self.subTest(renderer=renderer):
                self.assertRegex(source, rf"function {renderer}\(")
        for marker in (
            "entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 }",
            "function drawSceneAt", "function drawTransitionLens", "smoothstep((p - 0.24) / 0.52)",
            "const LOOK_UP_LAYERS", "function lookUpY", "function drawUpwardStack",
            "smoothstep((revealProgress - index * .13) / .33)", "node.compactLabel",
            "shortLabel: \"STUDY 1:1\"", "lookUpFontScale", "lookUpLabelWidths",
            "ctx.measureText(node.shortLabel)", "state.viewport.lookUpLabelWidths[index]",
            "FOLLOW THE LIGHT UP", "state.lookUpProgress", "state.lookUp", "requestScale(0)",
        ):
            with self.subTest(marker=marker):
                self.assertIn(marker, source)
        self.assertNotIn("loading screen", source.lower())

    def test_canvas_finishing_uses_bounded_materials_and_transient_feedback(self):
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        for marker in (
            "function buildMaterialPatterns", "function drawMaterialFinish",
            "function drawSceneAtmosphere", "function spawnPickupBurst",
            "function updateInteractionEffects", "state.effects.length > 72",
            "const pixelBudget", "createPattern(tile, \"repeat\")",
            "if (state.sliderPointerDown)", "lastDiscoverySize",
            "const bottomReserve = height < 380", "setProperty(\"--pin-x\"", "ctx.globalAlpha *= alpha",
            "drawAmbient(index, time, cameraX, cameraY)", "cameraX * (1 - depth)",
            "function updateAnchorHover(view)", "canvas.classList.toggle(\"is-over-anchor\", hoverIndex >= 0)",
            "function createArchiveIcon(index)", "const ARCHIVE_ICON_SHAPES", "const MATERIAL_BLEND_MODES",
            "const MATERIAL_STRENGTHS = [.30, .28, .18, .26, .20, .22]",
            "const AMBIENT_PALETTES", "const fiberCount = state.viewport.lowQuality ? 43 : 53",
            "const beamCount = state.viewport.lowQuality ? 5 : 8", "const causticCount = state.viewport.lowQuality ? 2 : 4",
            "state.viewport.lowQuality ? 5 : 10", "state.viewport.lowQuality ? 12 : 22",
            "Math.sin(time * .16) * .009", "if (document.hidden) return", "window.cancelAnimationFrame?.(renderFrameId)",
            "if (lastAudioScene === index && !noteTimer) scheduleAmbientNote(index)",
            "function blendHexColors", "lensColor = blendHexColors(fromColor, toColor, mix)",
        ):
            with self.subTest(marker=marker):
                self.assertIn(marker, source)
        self.assertIn("state.scale = value", source)
        self.assertIn("const aspect = state.viewport.width / state.viewport.height", source)

    def test_responsive_touch_motion_and_semantic_controls(self):
        page_source = (ROOT / "index.html").read_text(encoding="utf-8")
        style_source = (ROOT / "styles.css").read_text(encoding="utf-8")
        app_source = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertRegex(page_source, r'<canvas[^>]+role="img"')
        self.assertIn('aria-label="Return to the original study"', page_source)
        self.assertIn('aria-label="Open the field exhibition"', page_source)
        self.assertIn("aria-valuetext", page_source)
        self.assertIn("hint-touch", page_source)
        self.assertIn(".tool-button { min-width: 42px; width: 42px; min-height: 42px;", style_source)
        self.assertIn('.sound-button[aria-pressed="false"] .sound-icon path:nth-child(2)', style_source)
        self.assertIn(".scale-stop:active .stop-dot", style_source)
        self.assertIn("@media (hover: none) and (pointer: coarse)", style_source)
        self.assertIn("@media (max-height: 520px)", style_source)
        self.assertIn("@media (max-width: 600px) and (max-height: 650px) and (orientation: portrait)", style_source)
        self.assertIn(".game-shell.is-looking-up .look-up-button", style_source)
        self.assertIn(".game-shell { min-height: 0; }", style_source)
        self.assertIn("safe-area-inset-top", style_source)
        self.assertIn("@media (prefers-reduced-motion: reduce)", style_source)
        self.assertIn("#world.is-over-anchor:not(.is-dragging)", style_source)
        self.assertIn(".curiosity-card-mark svg", style_source)
        self.assertIn("handleMotionPreference", app_source)
        self.assertIn("function closeArchive()", app_source)
        self.assertIn("state.audioSuspendTimer = window.setTimeout", app_source)

    def test_curiosities_photography_audio_and_persistence(self):
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        for marker in (
            "localStorage.getItem(STORE_KEY)", "localStorage.setItem(STORE_KEY",
            "function collectCurrent", "function drawCurioCabinet", "function capturePhoto",
            "const saved = persist();", "device storage is unavailable", "scene.curiosity.token",
            "state.storageStatus = false", "SAVED ON THIS DEVICE", "THIS VISIT ONLY · DEVICE STORAGE UNAVAILABLE",
            "shot.toDataURL(\"image/jpeg\", .76)", "MAX_PHOTOS = 8",
            "window.AudioContext", "function updateSoundMood", "function scheduleAmbientNote",
        ):
            with self.subTest(marker=marker):
                self.assertIn(marker, source)
        self.assertEqual(source.count("curiosity: { name:"), 6)
        collectible_guards = (
            r"if \(!state\.discovered\.has\(0\)\) drawStudyCollectible\(",
            r"if \(!state\.discovered\.has\(1\)\) drawTownCollectible\(",
            r"if \(!state\.discovered\.has\(2\)\) drawCarpetCollectible\(",
            r"if \(!state\.discovered\.has\(3\)\) drawWatchCollectible\(",
            r"if \(!state\.discovered\.has\(4\)\) drawCrystalCollectible\(",
            r"if \(!state\.discovered\.has\(5\)\) drawPigmentCollectible\(",
        )
        for guard in collectible_guards:
            with self.subTest(guard=guard):
                self.assertRegex(source, guard)

    def test_runtime_smoke_exercises_shipped_application_paths(self):
        node = shutil.which("node")
        if node is None:
            self.skipTest("Runtime smoke: Node.js unavailable")
        result = subprocess.run(
            [node, "tests/runtime_smoke.js"], cwd=ROOT, capture_output=True,
            text=True, timeout=30,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("Runtime smoke passed", result.stdout)

    def test_readme_documents_non_gated_traversal_and_validation(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        for phrase in (
            "No puzzles, keys, or locked rooms", "RETURN TO STUDY", "look up",
            "python3 -m unittest discover -s tests -v", "up to eight photographs",
        ):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase.lower(), readme.lower())

    def test_pages_actions_and_permissions(self):
        source = (ROOT / PAGES).read_text(encoding="utf-8")
        for action in (
            "checkout@v4", "configure-pages@v5",
            "upload-pages-artifact@v3", "deploy-pages@v4",
        ):
            with self.subTest(action=action):
                self.assertIn(f"uses: actions/{action}", source)
        permissions = re.search(r"(?m)^permissions:\n((?:  [^\n]+\n)+)", source)
        self.assertIsNotNone(permissions, "Missing workflow permissions")
        self.assertEqual(
            dict(line.strip().split(": ", 1) for line in permissions[1].splitlines()),
            {"contents": "read", "pages": "write", "id-token": "write"},
        )

    def test_pages_default_branch_gate(self):
        source = (ROOT / PAGES).read_text(encoding="utf-8")
        self.assertRegex(
            source,
            r"(?m)^    if: .*github\.ref_type == 'branch'.*"
            r"github\.ref_name == github\.event\.repository\.default_branch",
        )
        self.assertNotRegex(source, r"(?m)^[^\n#]*\b(?:main|master)\b")
        self.assertRegex(source, r"(?m)^    needs: build$")

    def test_yaml_syntax_when_parser_available(self):
        ruby = shutil.which("ruby")
        if ruby is None:
            self.skipTest("YAML syntax: optional Ruby/Psych parser unavailable")
        probe = subprocess.run(
            [ruby, "-rpsych", "-rjson", "-e", ""], capture_output=True, text=True,
        )
        if probe.returncode != 0:
            self.skipTest("YAML syntax: optional Ruby/Psych parser unavailable")

        for path in YAML_FILES:
            with self.subTest(path=path):
                parsed = subprocess.run(
                    [ruby, "-rpsych", "-rjson", "-e",
                     "puts JSON.generate(Psych.safe_load_file(ARGV.fetch(0)))", path],
                    cwd=ROOT, capture_output=True, text=True,
                )
                self.assertEqual(parsed.returncode, 0, parsed.stderr)
                self.assertIsInstance(json.loads(parsed.stdout), dict)


if __name__ == "__main__":
    unittest.main()
