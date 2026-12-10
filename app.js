(() => {
  "use strict";

  const WIDTH = 1600;
  const HEIGHT = 900;
  const STORE_KEY = "room-contains-infinity-field-edition-v1";
  const MAX_PHOTOS = 8;
  const canvas = document.getElementById("world");
  const game = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });

  const SCENES = [
    {
      name: "The study",
      short: "THE STUDY",
      category: "HUMAN SCALE",
      ratio: "1 : 1",
      description: "Afternoon light, a half-open notebook, and a house waiting inside the house.",
      caption: "Start anywhere. The room will keep its place.",
      instruction: "The model is the doorway. Follow the small light.",
      entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 },
      hotspot: { x: 475, y: 535 },
      curiosity: { name: "The maker’s thimble", token: "A worn brass thimble" },
      color: "#e6bd74",
    },
    {
      name: "The model village",
      short: "THE MODEL",
      category: "MINIATURE SCALE",
      ratio: "1 : 32",
      description: "A whole neighborhood, built by hand. Someone has left the lamps on.",
      caption: "A clock is keeping time for a town that fits on a table.",
      instruction: "Take the cobbled lane. The carpet begins at the town’s edge.",
      entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 },
      hotspot: { x: 1192, y: 600 },
      curiosity: { name: "The lamplighter’s lantern", token: "A blue-glass street lantern" },
      color: "#efb96e",
    },
    {
      name: "A country of thread",
      short: "THE CARPET",
      category: "FIBRE LANDSCAPE",
      ratio: "1 : 6,400",
      description: "Wool rises like a forest. The paths beneath it run toward a brass moon.",
      caption: "The familiar pile of a rug becomes a living horizon.",
      instruction: "The brass moon is a pocket watch, seen from very far away.",
      entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 },
      hotspot: { x: 1180, y: 472 },
      curiosity: { name: "The weather-seed", token: "A pearl of dew caught in wool" },
      color: "#e4aa83",
    },
    {
      name: "The watch within",
      short: "THE WATCH",
      category: "MECHANICAL SCALE",
      ratio: "1 : 1.2M",
      description: "A brass city turns without rest. Its citizens live between the clicks.",
      caption: "Each gear carries a whole, quiet civilization.",
      instruction: "Follow the jeweled pivot into the glass garden.",
      entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 },
      hotspot: { x: 1190, y: 653 },
      curiosity: { name: "The lost minute", token: "One small golden gear" },
      color: "#e5c277",
    },
    {
      name: "The glass orchard",
      short: "THE CRYSTAL",
      category: "CRYSTAL ENVIRONMENT",
      ratio: "1 : 8.0M",
      description: "Inside a glass ornament, prismatic towers grow toward a blue-lit sky.",
      caption: "The ornament was not empty. It was only waiting for light.",
      instruction: "A single blue grain is turning the crystal light into a universe.",
      entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 },
      hotspot: { x: 1190, y: 615 },
      curiosity: { name: "A choir-moth wing", token: "A translucent prism wing" },
      color: "#b9d9e4",
    },
    {
      name: "A universe in dust",
      short: "THE PIGMENT",
      category: "MICROSCOPIC UNIVERSE",
      ratio: "1 : 63M",
      description: "A grain of blue pigment holds a night sky full of living, luminous things.",
      caption: "Look up. The study is still around every layer.",
      instruction: "Press U or follow the blue aperture upward to find the room again.",
      entry: { x: 800, y: 452 }, exit: { x: 800, y: 452 },
      hotspot: { x: 1190, y: 711 },
      curiosity: { name: "The first star", token: "A pinprick of living blue" },
      color: "#89d8e6",
    },
  ];

  // The nested return path is authored once; frames only animate its reveal and drawing.
  const LOOK_UP_LAYERS = [
    { sceneIndex: 5, y: 755, rx: 52, ry: 21, kind: "grain", color: "#8af3e8", label: "PIGMENT GRAIN · 1:63M", compactLabel: "PIGMENT · 1:63M", shortLabel: "PIGMENT 1:63M" },
    { sceneIndex: 4, y: 655, rx: 66, ry: 27, kind: "crystal", color: "#b9dfff", label: "GLASS ORNAMENT · 1:8.0M", compactLabel: "CRYSTAL · 1:8.0M", shortLabel: "CRYSTAL 1:8.0M" },
    { sceneIndex: 3, y: 553, rx: 81, ry: 32, kind: "watch", color: "#e4c475", label: "POCKET WATCH · 1:1.2M", compactLabel: "WATCH · 1:1.2M", shortLabel: "WATCH 1:1.2M" },
    { sceneIndex: 2, y: 449, rx: 99, ry: 37, kind: "fiber", color: "#edb48b", label: "CARPET FIBRES · 1:6,400", compactLabel: "THREAD · 1:6,400", shortLabel: "THREAD 1:6,400" },
    { sceneIndex: 1, y: 343, rx: 124, ry: 43, kind: "model", color: "#e3b97d", label: "MINIATURE STUDY · 1:32", compactLabel: "MODEL · 1:32", shortLabel: "MODEL 1:32" },
    { sceneIndex: 0, y: 221, rx: 217, ry: 70, kind: "study", color: "#f2d497", label: "YOUR STUDY · HUMAN SCALE · 1:1", compactLabel: "STUDY · 1:1", shortLabel: "STUDY 1:1" },
  ];

  // Reused drawing data stays outside the animation loop to avoid per-frame allocation churn.
  const MATERIAL_BLEND_MODES = ["soft-light", "soft-light", "multiply", "soft-light", "screen", "screen"];
  const MATERIAL_STRENGTHS = [.30, .28, .18, .26, .20, .22];
  const AMBIENT_PALETTES = [
    ["rgba(246,220,158,ALPHA)", "rgba(238,196,119,ALPHA)", "rgba(215,222,202,ALPHA)", "rgba(255,233,193,ALPHA)"],
    ["rgba(159,227,236,ALPHA)", "rgba(228,196,255,ALPHA)", "rgba(255,220,157,ALPHA)", "rgba(154,205,196,ALPHA)"],
  ];
  const CARPET_FIBER_PALETTE = ["#bd7667", "#de9a76", "#8e5b5a", "#d6a06e", "#6f7660", "#a4514e"];
  const STUDY_MOTHS = [[874, 289, .35, 0], [1014, 394, .23, 2.1], [527, 410, .2, 4.4]];
  const TOWN_PEOPLE = [
    { x: 575, y: 588, scale: 1.0, phase: 0 }, { x: 1020, y: 607, scale: .9, phase: 2.2 },
    { x: 905, y: 529, scale: .66, phase: 4 }, { x: 681, y: 487, scale: .53, phase: 1.2 },
    { x: 1198, y: 649, scale: .93, phase: 3.1 }, { x: 407, y: 650, scale: 1.1, phase: 5 },
  ];
  const CRYSTAL_MOTHS = [[566, 381, .55, 0], [1091, 421, .62, 1.4], [664, 543, .44, 3], [1011, 307, .5, 4.2], [1313, 513, .58, 2.2]];
  const WATCH_GEAR_DETAILS = [
    [580, 438, 116, .18], [1024, 383, 82, -.23], [934, 643, 61, .31],
    [479, 670, 45, -.28], [1119, 618, 42, .36], [807, 285, 52, -.29],
  ];
  const ARCHIVE_ICON_SHAPES = [
    [
      ["path", { d: "M6.5 15.5V9a5.5 5.5 0 0 1 11 0v6.5l1 3H5.5l1-3Z", class: "mark-fill" }],
      ["path", { d: "M6.5 15.5h11M8.2 6.2c1.7-1.2 6-1.2 7.6 0" }],
      ["circle", { cx: "9.5", cy: "10", r: ".55", class: "mark-dot" }],
      ["circle", { cx: "14.5", cy: "10", r: ".55", class: "mark-dot" }],
      ["circle", { cx: "12", cy: "12.7", r: ".55", class: "mark-dot" }],
    ],
    [
      ["path", { d: "M9 5.5V3.8h6v1.7l2 2-1.2 1.1v9.7H8.2V8.6L7 7.5l2-2Z", class: "mark-fill" }],
      ["path", { d: "M7 7.5h10M8.2 18.3h7.6M9.7 8.8v8.1M14.3 8.8v8.1M9.7 12.8h4.6M10 3.8V2.4h4v1.4" }],
    ],
    [
      ["path", { d: "M12 2.5c-1.6 3.2-6.4 7.4-6.4 11.6a6.4 6.4 0 0 0 12.8 0C18.4 9.9 13.6 5.7 12 2.5Z", class: "mark-fill" }],
      ["path", { d: "M9 14.4a3.1 3.1 0 0 0 3.1 3.1M14.3 8.5c1.4 1.5 2.2 2.8 2.2 4" }],
    ],
    [
      ["circle", { cx: "12", cy: "12", r: "6.5", class: "mark-fill" }],
      ["circle", { cx: "12", cy: "12", r: "2.2" }],
      ["path", { d: "M10 2.8h4v2.1a7.6 7.6 0 0 1 2.1.9l1.5-1.5 2.8 2.8-1.5 1.5a7.6 7.6 0 0 1 .9 2.1h2.1v4h-2.1a7.6 7.6 0 0 1-.9 2.1l1.5 1.5-2.8 2.8-1.5-1.5a7.6 7.6 0 0 1-2.1.9v2.1h-4v-2.1a7.6 7.6 0 0 1-2.1-.9l-1.5 1.5-2.8-2.8 1.5-1.5a7.6 7.6 0 0 1-.9-2.1H2.1v-4h2.1a7.6 7.6 0 0 1 .9-2.1L3.6 7.1l2.8-2.8 1.5 1.5a7.6 7.6 0 0 1 2.1-.9V2.8Z", transform: "translate(2.2 2.2) scale(.82)" }],
    ],
    [
      ["path", { d: "M11.2 10.4C8.8 5.3 3.1 4.4 3 8c-.1 2.6 3.2 5.2 8.2 5.8M12.8 10.4c2.4-5.1 8.1-6 8.2-2.4.1 2.6-3.2 5.2-8.2 5.8", class: "mark-fill" }],
      ["path", { d: "M12 8.5v9M9.5 17.5h5M10 10l-3.5 3M14 10l3.5 3" }],
      ["circle", { cx: "6.4", cy: "8.2", r: ".6", class: "mark-dot" }],
      ["circle", { cx: "17.6", cy: "8.2", r: ".6", class: "mark-dot" }],
    ],
    [
      ["path", { d: "M12 2.4 14.5 9.5 21.6 12 14.5 14.5 12 21.6 9.5 14.5 2.4 12 9.5 9.5 12 2.4Z", class: "mark-fill" }],
      ["circle", { cx: "12", cy: "12", r: "1.3", class: "mark-dot" }],
    ],
  ];

  const saved = loadSaved();
  const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const state = {
    scale: 0,
    targetScale: 0,
    animation: null,
    lastDirection: 1,
    lookUp: false,
    lookUpStartedAt: 0,
    lookUpProgress: 0,
    visited: new Set([0]),
    discovered: new Set(saved.discovered),
    photos: saved.photos,
    storageStatus: saved.storageStatus,
    soundEnabled: true,
    pointer: { x: 0, y: 0, inside: false, hoverEnabled: false, hoverIndex: -1 },
    camera: { x: 0, y: 0, panX: 0, panY: 0 },
    drag: null,
    keys: new Set(),
    viewport: { width: window.innerWidth, height: window.innerHeight, dpr: 1, fit: 1 },
    lastFrame: 0,
    toastTimer: 0,
    audioSuspendTimer: 0,
    sliderPointerDown: false,
    wheelTarget: null,
    wheelTimer: 0,
    transitionId: 0,
    effects: [],
    lastHudIndex: -1,
    lastHudLookUp: null,
    lastHudLookUpComplete: false,
    lastHudDiscovery: null,
    lastHudReadout: "",
    lastHudRangeText: "",
    lastHudMeasure: "",
    lastHudInstruction: "",
    lastHudRail: -1,
    lastHudCurrent: "",
    lastHudArchiveCount: "",
    lastDiscoveryPosition: { x: Number.NaN, y: Number.NaN },
    lastDiscoveryPinX: Number.NaN,
    lastDiscoverySize: { width: 0, height: 0 },
    discoveryLayoutDirty: true,
    sceneIntroTimer: 0,
    reduceMotion: Boolean(motionQuery?.matches),
  };

  const ui = {
    fieldIndex: document.getElementById("field-index-label"),
    sceneCategory: document.getElementById("scene-category"),
    sceneIndex: document.getElementById("scene-index"),
    sceneTitle: document.getElementById("scene-title"),
    sceneDescription: document.getElementById("scene-description"),
    sceneCaption: document.getElementById("scene-caption"),
    scaleReadout: document.getElementById("scale-readout"),
    scaleCurrent: document.getElementById("scale-current"),
    scaleInstruction: document.getElementById("scale-instruction"),
    scaleMeasure: document.getElementById("scale-measure"),
    scaleFill: document.getElementById("scale-rail-fill"),
    range: document.getElementById("scale-range"),
    stops: [...document.querySelectorAll(".scale-stop")],
    bigger: document.getElementById("larger-button"),
    smaller: document.getElementById("smaller-button"),
    discovery: document.getElementById("discovery-button"),
    discoveryMark: document.querySelector(".discovery-star"),
    discoveryName: document.getElementById("discovery-name"),
    discoveryCta: document.getElementById("discovery-cta"),
    lookUp: document.getElementById("look-up-button"),
    lookUpTitle: document.querySelector("#look-up-button strong"),
    sceneIntro: document.querySelector(".scene-intro"),
    hint: document.querySelector(".explorer-hint"),
    toast: document.getElementById("toast"),
    photoFlash: document.getElementById("photo-flash"),
    transitionCaption: document.getElementById("transition-caption"),
    archiveButton: document.getElementById("archive-button"),
    archiveCount: document.getElementById("archive-count"),
    archiveDialog: document.getElementById("archive-dialog"),
    archiveSummaryCount: document.getElementById("archive-summary-count"),
    archiveStorageStatus: document.getElementById("archive-storage-status"),
    curiosityGrid: document.getElementById("curiosity-grid"),
    photoGrid: document.getElementById("photo-grid"),
    photoCount: document.getElementById("photo-count"),
    emptyJournal: document.getElementById("empty-journal"),
    soundButton: document.getElementById("sound-toggle"),
    soundState: document.getElementById("sound-state"),
  };

  let audio = null;
  let materialPatterns = [];
  let renderFrameId = 0;
  let noteTimer = 0;
  let lastAudioScene = -1;
  const ambientParticles = SCENES.map((_, index) => makeParticles(index, index === 5 ? 100 : 54));

  function loadSaved() {
    let serialized;
    try {
      serialized = localStorage.getItem(STORE_KEY) || "{}";
    } catch (_) {
      return { discovered: [], photos: [], storageStatus: false };
    }
    let value;
    try {
      value = JSON.parse(serialized);
    } catch (_) {
      return { discovered: [], photos: [], storageStatus: null };
    }
    if (!value || typeof value !== "object") return { discovered: [], photos: [], storageStatus: null };
    const discovered = Array.isArray(value.discovered)
      ? value.discovered.filter((number) => Number.isInteger(number) && number >= 0 && number < SCENES.length)
      : [];
    const photos = Array.isArray(value.photos)
      ? value.photos.filter((photo) => photo && typeof photo.data === "string" && photo.data.startsWith("data:image/jpeg;base64,") && Number.isInteger(photo.level) && photo.level >= 0 && photo.level < SCENES.length).slice(0, MAX_PHOTOS)
      : [];
    return { discovered, photos, storageStatus: discovered.length || photos.length ? true : null };
  }

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        discovered: [...state.discovered],
        photos: state.photos.slice(0, MAX_PHOTOS),
      }));
      state.storageStatus = true;
      return true;
    } catch (_) {
      state.storageStatus = false;
      return false;
    }
  }

  function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
  function lerp(a, b, amount) { return a + (b - a) * amount; }
  function smoothstep(value) { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); }
  function easeInOut(value) { const t = clamp(value, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function exactLevel(value) { return Math.abs(value - Math.round(value)) < 0.002; }

  function activeView() {
    if (exactLevel(state.scale)) {
      const index = clamp(Math.round(state.scale), 0, SCENES.length - 1);
      return { index, from: index, to: index, progress: 0, direction: state.lastDirection };
    }
    if (state.lastDirection >= 0) {
      const from = clamp(Math.floor(state.scale), 0, SCENES.length - 1);
      const to = clamp(from + 1, 0, SCENES.length - 1);
      const progress = clamp(state.scale - from, 0, 1);
      return { index: progress < 0.5 ? from : to, from, to, progress, direction: 1 };
    }
    const from = clamp(Math.ceil(state.scale), 0, SCENES.length - 1);
    const to = clamp(from - 1, 0, SCENES.length - 1);
    const progress = clamp(from - state.scale, 0, 1);
    return { index: progress < 0.5 ? from : to, from, to, progress, direction: -1 };
  }

  function requestScale(target) {
    const next = clamp(Number(target) || 0, 0, SCENES.length - 1);
    if (Math.abs(next - state.scale) < 0.005) {
      state.targetScale = next;
      state.animation = null;
      return;
    }
    if (Math.abs(next - state.targetScale) < 0.005 && state.animation) return;
    state.lastDirection = next > state.scale ? 1 : -1;
    state.targetScale = next;
    state.animation = {
      startValue: state.scale,
      endValue: next,
      startTime: performance.now(),
      duration: state.reduceMotion ? 140 : Math.max(720, Math.abs(next - state.scale) * 1080),
    };
    state.transitionId += 1;
    state.lookUp = false;
    const direction = next > state.scale ? 1 : -1;
    const active = activeView().index;
    const nextIndex = clamp(active + direction, 0, SCENES.length - 1);
    ui.transitionCaption.textContent = direction > 0
      ? `Following the scale · ${SCENES[nextIndex].short.toLowerCase()}`
      : `Growing back · ${SCENES[nextIndex].short.toLowerCase()}`;
    ui.transitionCaption.classList.remove("is-visible");
    void ui.transitionCaption.offsetWidth;
    ui.transitionCaption.classList.add("is-visible");
  }

  function chooseStop(index) { requestScale(index); }

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const mobile = width < 720;
    const memory = Number(window.navigator?.deviceMemory) || 4;
    const dprCap = mobile ? 1.3 : memory <= 2 ? 1.25 : memory <= 4 ? 1.5 : 1.75;
    const pixelBudget = mobile ? 2800000 : memory <= 2 ? 2400000 : memory <= 4 ? 5800000 : 8300000;
    const pixelCap = Math.sqrt(pixelBudget / (width * height));
    const dpr = Math.max(.5, Math.min(window.devicePixelRatio || 1, dprCap, pixelCap));
    const fit = Math.max(width / WIDTH, height / HEIGHT);
    const lookUpFontScale = Math.max(1, 1 / fit);
    const lookUpFonts = {
      compact: `700 ${(9 * lookUpFontScale).toFixed(1)}px system-ui, sans-serif`,
      full: `700 ${(10 * lookUpFontScale).toFixed(1)}px system-ui, sans-serif`,
      study: `700 ${(11 * lookUpFontScale).toFixed(1)}px system-ui, sans-serif`,
    };
    const previousFont = ctx.font;
    ctx.font = lookUpFonts.compact;
    const lookUpLabelWidths = LOOK_UP_LAYERS.map((node) => ({
      compact: ctx.measureText(node.compactLabel).width,
      short: ctx.measureText(node.shortLabel).width,
    }));
    ctx.font = previousFont;
    state.viewport = {
      width, height, dpr, fit,
      lowQuality: mobile || memory <= 2 || dpr < .95,
      lookUpFonts,
      lookUpLabelWidths,
    };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    state.discoveryLayoutDirty = true;
    positionDiscovery();
  }

  function beginScene(index, now, panX = state.camera.panX, panY = state.camera.panY) {
    ctx.save();
    const scene = SCENES[index];
    const anchor = scene.entry;
    const camX = state.camera.x + panX * 0.36;
    const camY = state.camera.y + panY * 0.36;
    ctx.translate(WIDTH / 2 + camX, HEIGHT / 2 + camY);
    ctx.scale(1, 1);
    ctx.translate(-anchor.x, -anchor.y);
    drawScene(index, now, camX, camY);
    ctx.restore();
  }

  function drawSceneAt(index, now, zoom, anchor, alpha = 1, cameraX = 0, cameraY = 0) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(WIDTH / 2 + cameraX, HEIGHT / 2 + cameraY);
    ctx.scale(zoom, zoom);
    ctx.translate(-anchor.x, -anchor.y);
    drawScene(index, now, cameraX, cameraY);
    ctx.restore();
  }

  function render(now) {
    const { width, height, dpr, fit } = state.viewport;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#171d1b";
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(dpr * fit, 0, 0, dpr * fit, dpr * (width / 2 - WIDTH * fit / 2), dpr * (height / 2 - HEIGHT * fit / 2));

    const view = activeView();
    updateAnchorHover(view);
    state.visited.add(view.index);
    const time = state.reduceMotion ? 0 : now / 1000;
    const cameraX = state.camera.x + state.camera.panX * 0.36;
    const cameraY = state.camera.y + state.camera.panY * 0.36;
    if (view.from === view.to || view.progress < 0.001 || view.progress > 0.999) {
      const index = view.progress > 0.999 ? view.to : view.from;
      drawSceneAt(index, time, 1, SCENES[index].entry, 1, cameraX, cameraY);
    } else {
      const p = view.progress;
      const morph = smoothstep((p - 0.24) / 0.52);
      const sourceZoom = 1 + 1.08 * Math.pow(p, 1.12);
      const destinationZoom = 2.08 - 1.08 * Math.pow(p, .88);
      const sourceAnchor = view.direction > 0 ? SCENES[view.from].exit : SCENES[view.from].entry;
      const destinationAnchor = view.direction > 0 ? SCENES[view.to].entry : SCENES[view.to].exit;
      drawSceneAt(view.from, time, sourceZoom, sourceAnchor, 1 - morph, cameraX * (1 - p), cameraY * (1 - p));
      drawSceneAt(view.to, time, destinationZoom, destinationAnchor, morph, cameraX * p, cameraY * p);
      drawTransitionLens(time, p, morph, SCENES[view.from].color, SCENES[view.to].color);
    }

    if (state.lookUp && view.index === 5) drawUpwardStack(time);
    updateHud(view);
    positionDiscovery(view.index);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function blendHexColors(from, to, amount) {
    const start = Number.parseInt(from.slice(1), 16);
    const end = Number.parseInt(to.slice(1), 16);
    const channel = (shift) => Math.round(lerp((start >> shift) & 255, (end >> shift) & 255, amount));
    return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
  }

  function drawTransitionLens(time, progress, mix, fromColor, toColor) {
    const strength = Math.sin(Math.PI * progress);
    if (strength < 0.006) return;
    const lensColor = blendHexColors(fromColor, toColor, mix);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const bloom = ctx.createRadialGradient(800, 452, 8, 800, 452, 520);
    bloom.addColorStop(0, `rgba(255,239,201,${0.20 * strength})`);
    bloom.addColorStop(.24, `rgba(205,229,219,${0.10 * strength})`);
    bloom.addColorStop(1, "rgba(185,222,218,0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = .18 + strength * .48;
    ctx.strokeStyle = lensColor;
    ctx.lineWidth = 1.25 + strength * 1.8;
    const radius = 45 + smoothstep(progress) * 590;
    ctx.beginPath();
    ctx.ellipse(800, 452, radius, radius * .57, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = strength * .34;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(800, 452, radius * .86, radius * .51, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 7; i += 1) {
      const angle = (Math.PI * 2 * i) / 7 + time * .12;
      const inner = radius * (.34 + (i % 3) * .05);
      const outer = radius * (1.08 + .08 * Math.sin(time + i));
      ctx.globalAlpha = strength * .1;
      ctx.beginPath();
      ctx.moveTo(800 + Math.cos(angle) * inner, 452 + Math.sin(angle) * inner * .6);
      ctx.lineTo(800 + Math.cos(angle) * outer, 452 + Math.sin(angle) * outer * .6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function setTextIfChanged(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function setHtmlIfChanged(element, value) {
    if (element.innerHTML !== value) element.innerHTML = value;
  }

  function updateHud(view) {
    const index = view.index;
    const scene = SCENES[index];
    const indexChanged = index !== state.lastHudIndex;
    const lookChanged = state.lastHudLookUp !== state.lookUp;
    const lookUpComplete = state.lookUpProgress >= 1;
    const lookUpCompletionChanged = state.lastHudLookUpComplete !== lookUpComplete;
    const lookUpMode = state.lookUp && index === 5;
    if (game.classList.contains("is-looking-up") !== lookUpMode) game.classList.toggle("is-looking-up", lookUpMode);
    const alreadyFound = state.discovered.has(index);
    const discoveryChanged = indexChanged || `${index}:${alreadyFound}` !== state.lastHudDiscovery;
    const inBetween = !exactLevel(state.scale);

    if (audio && lastAudioScene !== index) updateSoundMood(index);
    if (indexChanged) {
      setHtmlIfChanged(ui.fieldIndex, `FIELD NOTES <b>${String(index + 1).padStart(2, "0")} / 06</b>`);
      setTextIfChanged(ui.sceneCategory, scene.category);
      setTextIfChanged(ui.sceneIndex, `${String(index + 1).padStart(2, "0")} — 06`);
      setTextIfChanged(ui.sceneTitle, scene.name);
      setTextIfChanged(ui.sceneDescription, scene.description);
      game.style.setProperty("--scene-accent", scene.color);
      ui.stops.forEach((stop, stopIndex) => {
        const active = stopIndex === index;
        stop.classList.toggle("is-active", active);
        stop.classList.toggle("is-past", state.visited.has(stopIndex) && !active);
        if (active) stop.setAttribute("aria-current", "step");
        else stop.removeAttribute("aria-current");
      });
      ui.lookUp.hidden = index !== 5;
      if (state.lastHudIndex >= 0 && !state.reduceMotion) {
        ui.sceneIntro.classList.remove("is-entering");
        void ui.sceneIntro.offsetWidth;
        ui.sceneIntro.classList.add("is-entering");
        window.clearTimeout(state.sceneIntroTimer);
        state.sceneIntroTimer = window.setTimeout(() => ui.sceneIntro.classList.remove("is-entering"), 560);
      }
      state.lastHudIndex = index;
    }

    const caption = state.lookUp && index === 5
      ? "There is no outside. The study is still around every layer."
      : scene.caption;
    if (indexChanged || lookChanged) setTextIfChanged(ui.sceneCaption, caption);
    state.lastHudLookUp = state.lookUp;
    state.lastHudLookUpComplete = lookUpComplete;

    const readout = inBetween
      ? `${SCENES[view.from].short} <span>↔</span> ${SCENES[view.to].short}`
      : `${scene.short} <span>·</span> ${scene.ratio}`;
    if (readout !== state.lastHudReadout) {
      setHtmlIfChanged(ui.scaleReadout, readout);
      state.lastHudReadout = readout;
    }
    const currentLabel = `${String(index + 1).padStart(2, "0")} <i>/</i> 06`;
    if (currentLabel !== state.lastHudCurrent) {
      setHtmlIfChanged(ui.scaleCurrent, currentLabel);
      state.lastHudCurrent = currentLabel;
    }

    const instruction = inBetween ? "The anchor is holding while the world changes around it." : scene.instruction;
    if (instruction !== state.lastHudInstruction) {
      setTextIfChanged(ui.scaleInstruction, instruction);
      state.lastHudInstruction = instruction;
    }
    const progressPercent = Math.round(view.progress * 20) * 5;
    const measure = inBetween
      ? `BETWEEN WORLDS · ${progressPercent}%`
      : `${scene.category} · ${scene.ratio}`;
    const rangeText = inBetween
      ? `Between ${SCENES[view.from].name} and ${SCENES[view.to].name}, ${Math.round(view.progress * 10) * 10} percent`
      : `${scene.name}, ${scene.category.toLowerCase()}, ratio ${scene.ratio.replace(" : ", " to ")}`;
    if (rangeText !== state.lastHudRangeText) {
      ui.range.setAttribute("aria-valuetext", rangeText);
      state.lastHudRangeText = rangeText;
    }
    if (measure !== state.lastHudMeasure) {
      setTextIfChanged(ui.scaleMeasure, measure);
      state.lastHudMeasure = measure;
    }

    const railWidth = Math.round(clamp(state.scale / (SCENES.length - 1) * 100, 0, 100) * 10) / 10;
    if (Math.abs(railWidth - state.lastHudRail) >= .2) {
      ui.scaleFill.style.width = `${railWidth}%`;
      state.lastHudRail = railWidth;
    }
    if (!state.sliderPointerDown && document.activeElement !== ui.range && Math.abs(Number(ui.range.value) - state.scale) > .012) {
      ui.range.value = String(state.scale);
    }

    const largerDisabled = state.scale <= .005;
    const smallerDisabled = state.scale >= SCENES.length - 1 - .005;
    if (ui.bigger.disabled !== largerDisabled) ui.bigger.disabled = largerDisabled;
    if (ui.smaller.disabled !== smallerDisabled) ui.smaller.disabled = smallerDisabled;

    if (discoveryChanged) {
      const curiosity = scene.curiosity;
      ui.discoveryMark.replaceChildren(createArchiveIcon(index));
      setTextIfChanged(ui.discoveryName, curiosity.name);
      setHtmlIfChanged(ui.discoveryCta, alreadyFound ? "COLLECTED <span aria-hidden=\"true\">✓</span>" : "COLLECT <span aria-hidden=\"true\">↗</span>");
      ui.discovery.classList.toggle("is-collected", alreadyFound);
      ui.discovery.disabled = alreadyFound;
      ui.discovery.setAttribute("aria-label", alreadyFound ? `${curiosity.name}, already added to the study exhibition` : `Collect ${curiosity.name}`);
      state.discoveryLayoutDirty = true;
      state.lastHudDiscovery = `${index}:${alreadyFound}`;
    }
    if (index === 5 && (indexChanged || lookChanged || lookUpCompletionChanged)) {
      const lookUpTitle = state.lookUp
        ? lookUpComplete ? "YOU FOUND THE ROOM" : "FOLLOW THE LIGHT UP"
        : "LOOK UP · FIND THE ROOM";
      setTextIfChanged(ui.lookUpTitle, lookUpTitle);
      ui.lookUp.setAttribute("aria-pressed", String(state.lookUp));
    }
    const foundCount = String(state.discovered.size);
    if (foundCount !== state.lastHudArchiveCount) {
      setTextIfChanged(ui.archiveCount, foundCount);
      state.lastHudArchiveCount = foundCount;
    }
  }

  function positionDiscovery(index = activeView().index) {
    if (!ui || !ui.discovery) return;
    const scene = SCENES[index];
    if (!scene) return;
    const { width, height, fit } = state.viewport;
    const x = width / 2 + (scene.hotspot.x - WIDTH / 2 + state.camera.x + state.camera.panX * .36) * fit;
    const y = height / 2 + (scene.hotspot.y - HEIGHT / 2 + state.camera.y + state.camera.panY * .36) * fit;
    if (state.discoveryLayoutDirty || !state.lastDiscoverySize.width) {
      const bounds = ui.discovery.getBoundingClientRect();
      state.lastDiscoverySize = {
        width: bounds.width || (width < 600 ? 207 : 250),
        height: bounds.height || 48,
      };
      state.discoveryLayoutDirty = false;
    }
    const box = state.lastDiscoverySize;
    const xMargin = Math.min(width / 2, box.width / 2 + 8);
    const pinX = clamp(x, xMargin, width - xMargin);
    const topMargin = box.height + Math.max(48, height * .14);
    const bottomReserve = height < 380 ? 105 : clamp(height * .31, 170, 220);
    const pinY = clamp(y, Math.min(height, topMargin), Math.max(topMargin, height - bottomReserve));
    const boxPinX = clamp(x - pinX + box.width / 2, 16, box.width - 16);
    if (Math.abs(pinX - state.lastDiscoveryPosition.x) > .5) ui.discovery.style.left = `${pinX}px`;
    if (Math.abs(pinY - state.lastDiscoveryPosition.y) > .5) ui.discovery.style.top = `${pinY}px`;
    if (Math.abs(boxPinX - state.lastDiscoveryPinX) > .5) {
      ui.discovery.style.setProperty("--pin-x", `${boxPinX}px`);
      state.lastDiscoveryPinX = boxPinX;
    }
    state.lastDiscoveryPosition = { x: pinX, y: pinY };
  }

  function showToast(message, duration = 2700) {
    ui.toast.textContent = message;
    ui.toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => ui.toast.classList.remove("is-visible"), duration);
  }

  function spawnPickupBurst(index) {
    if (state.reduceMotion) return;
    const anchor = SCENES[index].hotspot;
    const color = SCENES[index].color;
    const now = performance.now();
    state.effects.push({ kind: "ring", index, x: anchor.x, y: anchor.y - 5, age: 0, duration: .72, color, born: now });
    for (let i = 0; i < 22; i += 1) {
      const angle = (Math.PI * 2 * i) / 22 + (i % 3) * .08;
      const speed = 34 + (i % 6) * 11;
      state.effects.push({
        kind: "spark", index, x: anchor.x, y: anchor.y - 5,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 18,
        age: 0, duration: .48 + (i % 5) * .085, color,
        size: 1.25 + (i % 4) * .55, born: now,
      });
    }
    if (state.effects.length > 72) state.effects.splice(0, state.effects.length - 72);
  }

  function drawInteractionEffects(index) {
    if (!state.effects.length) return;
    const sceneAlpha = ctx.globalAlpha;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    state.effects.forEach((effect) => {
      if (effect.index !== index) return;
      const progress = clamp(effect.age / effect.duration, 0, 1);
      const alpha = (1 - progress) ** 1.5;
      ctx.globalAlpha = sceneAlpha * alpha;
      if (effect.kind === "ring") {
        const radius = 15 + progress * 76;
        ctx.beginPath(); ctx.ellipse(effect.x, effect.y, radius, radius * .58, 0, 0, Math.PI * 2);
        ctx.strokeStyle = effect.color; ctx.lineWidth = 1.6 * (1 - progress) + .25; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(effect.x, effect.y, radius * .74, radius * .43, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,244,213,.75)"; ctx.lineWidth = .65; ctx.stroke();
      } else {
        const tailX = effect.x - effect.vx * .09;
        const tailY = effect.y - effect.vy * .09;
        line(tailX, tailY, effect.x, effect.y, effect.color, effect.size * .72);
        circle(effect.x, effect.y, effect.size * (1 - progress * .28), "rgba(255,247,220,.92)");
      }
    });
    ctx.restore();
  }

  function updateInteractionEffects(delta) {
    if (!state.effects.length) return;
    const seconds = Math.min(delta, 50) / 1000;
    state.effects.forEach((effect) => {
      effect.age += seconds;
      if (effect.kind === "spark") {
        effect.vy += 34 * seconds;
        effect.x += effect.vx * seconds;
        effect.y += effect.vy * seconds;
        effect.vx *= Math.pow(.982, seconds * 60);
      }
    });
    state.effects = state.effects.filter((effect) => effect.age < effect.duration);
  }

  function collectCurrent() {
    const index = activeView().index;
    if (state.discovered.has(index)) return;
    spawnPickupBurst(index);
    state.discovered.add(index);
    const saved = persist();
    updateArchive();
    const curiosity = SCENES[index].curiosity;
    showToast(saved
      ? `${curiosity.token} — carried back to the study.`
      : `${curiosity.token} — kept for this visit; device storage is unavailable.`);
    playChime([520, 620, 740, 390, 920, 1160][index], .7);
  }

  function capturePhoto() {
    const index = activeView().index;
    try {
      const shot = document.createElement("canvas");
      const aspect = state.viewport.width / state.viewport.height;
      const longEdge = 960;
      shot.width = Math.max(1, Math.round(aspect >= 1 ? longEdge : longEdge * aspect));
      shot.height = Math.max(1, Math.round(aspect >= 1 ? longEdge / aspect : longEdge));
      const shotCtx = shot.getContext("2d");
      shotCtx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, shot.width, shot.height);
      const data = shot.toDataURL("image/jpeg", .76);
      state.photos.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, level: index, title: SCENES[index].name, time: Date.now(), data });
      state.photos = state.photos.slice(0, MAX_PHOTOS);
      const saved = persist();
      updateArchive();
      ui.photoFlash.classList.remove("is-flashing");
      void ui.photoFlash.offsetWidth;
      ui.photoFlash.classList.add("is-flashing");
      showToast(saved
        ? `Photograph saved · ${SCENES[index].name}`
        : `Photograph kept for this visit only · device storage is unavailable.`, 2600);
      playChime(770, .14, .025);
    } catch (_) {
      showToast("The camera could not save this view. Try another photograph.");
    }
  }

  function createArchiveIcon(index) {
    const namespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(namespace, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    ARCHIVE_ICON_SHAPES[index].forEach(([tag, attributes]) => {
      const shape = document.createElementNS(namespace, tag);
      Object.entries(attributes).forEach(([name, value]) => shape.setAttribute(name, value));
      icon.append(shape);
    });
    return icon;
  }

  function updateArchive() {
    state.lastHudArchiveCount = String(state.discovered.size);
    ui.archiveCount.textContent = state.lastHudArchiveCount;
    ui.archiveButton.setAttribute("aria-label", `Open the field exhibition · ${state.discovered.size} of ${SCENES.length} curiosities collected`);
    ui.archiveSummaryCount.textContent = `${state.discovered.size} ${state.discovered.size === 1 ? "curiosity" : "curiosities"} collected`;
    ui.archiveStorageStatus.textContent = state.storageStatus === false
      ? "THIS VISIT ONLY · DEVICE STORAGE UNAVAILABLE"
      : state.storageStatus === true
        ? "SAVED ON THIS DEVICE"
        : "SAVE STATUS APPEARS AFTER YOUR FIRST FIND";
    ui.curiosityGrid.replaceChildren();
    SCENES.forEach((scene, index) => {
      const found = state.discovered.has(index);
      const card = document.createElement("article");
      card.className = `curiosity-card${found ? " is-found" : ""}`;
      const mark = document.createElement("span");
      mark.className = "curiosity-card-mark";
      mark.style.setProperty("--relic-accent", scene.color);
      mark.setAttribute("aria-hidden", "true");
      mark.append(createArchiveIcon(index));
      const copy = document.createElement("span");
      copy.className = "curiosity-card-copy";
      const label = document.createElement("small");
      label.textContent = `${String(index + 1).padStart(2, "0")} · ${scene.short}`;
      const name = document.createElement("strong");
      name.textContent = scene.curiosity.name;
      const note = document.createElement("span");
      note.textContent = found ? scene.curiosity.token : "Waiting somewhere in this world";
      copy.append(label, name, note);
      card.append(mark, copy);
      ui.curiosityGrid.append(card);
    });

    ui.photoCount.textContent = `${state.photos.length} / ${MAX_PHOTOS}`;
    ui.photoGrid.replaceChildren();
    ui.emptyJournal.hidden = state.photos.length > 0;
    state.photos.forEach((photo) => {
      const item = document.createElement("article");
      item.className = "photo-card";
      const image = document.createElement("img");
      image.src = photo.data;
      image.alt = `Field photograph of ${photo.title}`;
      image.loading = "lazy";
      const caption = document.createElement("span");
      caption.textContent = photo.title;
      item.append(image, caption);
      ui.photoGrid.append(item);
    });
  }

  function openArchive() {
    updateArchive();
    if (typeof ui.archiveDialog.showModal === "function") ui.archiveDialog.showModal();
    else ui.archiveDialog.setAttribute("open", "");
  }

  function closeArchive() {
    if (typeof ui.archiveDialog.close === "function") ui.archiveDialog.close();
    else ui.archiveDialog.removeAttribute("open");
  }

  function toggleLookUp() {
    if (activeView().index !== 5) return;
    state.lookUp = !state.lookUp;
    if (state.lookUp) {
      state.lookUpStartedAt = performance.now();
      state.lookUpProgress = state.reduceMotion ? 1 : 0;
      showToast("The room is still here, around every layer.", 3600);
      playChime(480, .55, .03);
    } else {
      state.lookUpProgress = 0;
    }
  }

  function worldToScreen(point) {
    const { width, height, fit } = state.viewport;
    return {
      x: width / 2 + (point.x - WIDTH / 2 + state.camera.x + state.camera.panX * .36) * fit,
      y: height / 2 + (point.y - HEIGHT / 2 + state.camera.y + state.camera.panY * .36) * fit,
    };
  }

  function updateAnchorHover(view) {
    let hoverIndex = -1;
    if (state.pointer.hoverEnabled && state.pointer.inside && !state.drag && !state.animation
      && !state.lookUp && view.from === view.to && view.index < SCENES.length - 1) {
      const anchor = worldToScreen(SCENES[view.index].exit);
      if (Math.hypot(state.pointer.x - anchor.x, state.pointer.y - anchor.y) < 96) hoverIndex = view.index;
    }
    if (hoverIndex !== state.pointer.hoverIndex) {
      state.pointer.hoverIndex = hoverIndex;
      canvas.classList.toggle("is-over-anchor", hoverIndex >= 0);
    }
  }

  function clickWorldAction(clientX, clientY) {
    if (state.animation) return;
    const view = activeView();
    const index = view.index;
    const scene = SCENES[index];
    const hot = worldToScreen(scene.hotspot);
    if (!state.discovered.has(index) && Math.hypot(clientX - hot.x, clientY - hot.y) < 55) {
      collectCurrent();
      return;
    }
    if (index < SCENES.length - 1) {
      const portal = worldToScreen(scene.exit);
      if (Math.hypot(clientX - portal.x, clientY - portal.y) < 96) requestScale(Math.min(SCENES.length - 1, Math.floor(state.scale + 1.001)));
    }
  }

  function handleWheel(event) {
    if (ui.archiveDialog.open) return;
    event.preventDefault();
    const direction = Math.sign(event.deltaY);
    if (!direction) return;
    const base = state.wheelTarget !== null ? state.wheelTarget : (state.animation ? state.targetScale : state.scale);
    state.wheelTarget = clamp(base + clamp(event.deltaY / 420, -0.7, 0.7), 0, SCENES.length - 1);
    window.clearTimeout(state.wheelTimer);
    state.wheelTimer = window.setTimeout(() => {
      requestScale(state.wheelTarget);
      state.wheelTarget = null;
    }, 85);
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (ui.archiveDialog.open) {
      if (key === "escape") { closeArchive(); event.preventDefault(); }
      return;
    }
    const isTextTarget = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
    if (isTextTarget) return;
    if (["w", "a", "s", "d"].includes(key)) state.keys.add(key);
    if (key === "p") { event.preventDefault(); capturePhoto(); }
    else if (key === "e") { event.preventDefault(); collectCurrent(); }
    else if (key === "u") { event.preventDefault(); toggleLookUp(); }
    else if (key === "]" || key === "+" || key === "=") { event.preventDefault(); requestScale(Math.min(SCENES.length - 1, Math.floor(state.scale + .001) + 1)); }
    else if (key === "[" || key === "-" || key === "_") { event.preventDefault(); requestScale(Math.max(0, Math.ceil(state.scale - .001) - 1)); }
  }

  function handleKeyUp(event) { state.keys.delete(event.key.toLowerCase()); }

  function update(now) {
    const delta = Math.min(50, Math.max(0, now - (state.lastFrame || now)));
    state.lastFrame = now;
    if (state.lookUp && activeView().index === 5) {
      state.lookUpProgress = state.reduceMotion ? 1 : clamp((now - state.lookUpStartedAt) / 1700, 0, 1);
    } else {
      state.lookUpProgress = 0;
    }
    updateInteractionEffects(delta);
    if (state.animation) {
      const animation = state.animation;
      const progress = clamp((now - animation.startTime) / animation.duration, 0, 1);
      state.scale = lerp(animation.startValue, animation.endValue, easeInOut(progress));
      if (progress >= 1) {
        state.scale = animation.endValue;
        state.targetScale = animation.endValue;
        state.animation = null;
      }
    }

    const speed = delta * .115;
    if (state.keys.has("a")) state.camera.panX += speed;
    if (state.keys.has("d")) state.camera.panX -= speed;
    if (state.keys.has("w")) state.camera.panY += speed;
    if (state.keys.has("s")) state.camera.panY -= speed;
    state.camera.panX = clamp(state.camera.panX, -155, 155);
    state.camera.panY = clamp(state.camera.panY, -105, 105);
    const pointerX = !state.reduceMotion && state.pointer.inside ? (state.pointer.x / state.viewport.width - .5) * 28 : 0;
    const pointerY = !state.reduceMotion && state.pointer.inside ? (state.pointer.y / state.viewport.height - .5) * 18 : 0;
    const focusY = state.lookUp && activeView().index === 5 ? 24 : 0;
    const cameraBlend = state.reduceMotion ? 1 : 1 - Math.exp(-delta * .0097);
    state.camera.x = lerp(state.camera.x, -pointerX, cameraBlend);
    state.camera.y = lerp(state.camera.y, -pointerY + focusY, cameraBlend);
  }

  function frame(now) {
    renderFrameId = 0;
    if (document.hidden) return;
    update(now);
    render(now);
    renderFrameId = requestAnimationFrame(frame);
  }

  function makeParticles(seed, count) {
    let current = (seed + 1) * 971;
    const random = () => {
      current = (current * 16807) % 2147483647;
      return (current - 1) / 2147483646;
    };
    return Array.from({ length: count }, (_, i) => ({
      x: random() * WIDTH,
      y: random() * HEIGHT,
      radius: .5 + random() * (seed === 5 ? 2.5 : 1.9),
      phase: random() * Math.PI * 2,
      drift: .1 + random() * .7,
      tint: i % 4,
    }));
  }

  // Canvas drawing helpers: all six environments are bounded, authored views.
  function gradient(x1, y1, x2, y2, stops) {
    const fill = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  }
  function radial(x, y, inner, outer, stops) {
    const fill = ctx.createRadialGradient(x, y, inner, x, y, outer);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  }
  function rect(x, y, width, height, fill, stroke = null, lineWidth = 1) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.strokeRect(x, y, width, height); }
  }
  function roundRect(x, y, width, height, radius, fill, stroke = null, lineWidth = 1) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function path(points, fill, stroke = null, lineWidth = 1, close = true) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    if (close) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function line(x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function ellipse(x, y, radiusX, radiusY, fill, stroke = null, width = 1, rotation = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function circle(x, y, radius, fill, stroke = null, width = 1) { ellipse(x, y, radius, radius, fill, stroke, width); }
  function label(text, x, y, font, color, align = "left") {
    ctx.font = font; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillStyle = color; ctx.fillText(text, x, y);
  }
  function glow(x, y, radius, color, amount = .4) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = radial(x, y, 0, radius, [[0, color.replace("ALPHA", String(amount))], [1, color.replace("ALPHA", "0")]]);
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }
  function drawAmbient(index, time, cameraX = 0, cameraY = 0) {
    const particles = ambientParticles[index];
    const colors = AMBIENT_PALETTES[index >= 4 ? 1 : 0];
    ctx.save();
    ctx.globalCompositeOperation = index >= 4 ? "screen" : "lighter";
    const count = state.viewport.lowQuality ? Math.ceil(particles.length * .56) : particles.length;
    for (let i = 0; i < count; i += 1) {
      const particle = particles[i];
      const drift = time * particle.drift * (index === 2 ? .55 : 1);
      const depth = .34 + Math.min(particle.radius / 2.5, 1) * .46;
      const rawX = particle.x + Math.sin(drift + particle.phase) * (index === 2 ? 26 : 13) - cameraX * (1 - depth);
      const x = ((rawX % WIDTH) + WIDTH) % WIDTH;
      let y = particle.y + Math.sin(drift * .8 + particle.phase) * 15 - cameraY * (1 - depth);
      if (index === 0) y = ((particle.y - drift * 3 - cameraY * (1 - depth) + HEIGHT) % HEIGHT + HEIGHT) % HEIGHT;
      const pulse = .42 + .36 * (Math.sin(time * 1.3 + particle.phase) + 1) / 2;
      const color = colors[particle.tint].replace("ALPHA", String(pulse * (index === 5 ? .58 : .39)));
      circle(x, y, particle.radius * (index === 5 ? 1.12 : 1), color);
      if (index === 5 && i % 9 === 0) {
        line(x - 4, y, x + 4, y, color, .7);
        line(x, y - 4, x, y + 4, color, .7);
      }
    }
    ctx.restore();
  }

  function buildMaterialPatterns() {
    const size = 256;
    return SCENES.map((_, index) => {
      const tile = document.createElement("canvas");
      tile.width = size;
      tile.height = size;
      const texture = tile.getContext("2d");
      let seed = (index + 1) * 12871;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      if (index === 0) {
        for (let i = 0; i < 66; i += 1) {
          const y = random() * size;
          const drift = 2 + random() * 12;
          texture.beginPath(); texture.moveTo(0, y);
          texture.bezierCurveTo(62, y + drift, 146, y - drift, size, y + Math.sin(y) * 2);
          texture.strokeStyle = i % 4 === 0 ? "rgba(246,222,175,.19)" : "rgba(72,47,31,.13)";
          texture.lineWidth = .45 + random() * 1.1; texture.stroke();
        }
        for (let i = 0; i < 48; i += 1) {
          const x = random() * size, y = random() * size;
          texture.fillStyle = "rgba(255,240,205,.22)"; texture.fillRect(x, y, .7, .7);
        }
      } else if (index === 1) {
        for (let i = 0; i < 220; i += 1) {
          const x = random() * size, y = random() * size;
          texture.fillStyle = i % 3 ? "rgba(74,48,33,.14)" : "rgba(255,225,177,.2)";
          texture.beginPath(); texture.ellipse(x, y, .4 + random() * 1.2, .35 + random() * .8, random() * 3, 0, Math.PI * 2); texture.fill();
        }
        for (let y = 8; y < size; y += 22) {
          texture.beginPath(); texture.moveTo(0, y); texture.bezierCurveTo(70, y + 2, 179, y - 2, size, y + Math.sin(y) * .7);
          texture.strokeStyle = "rgba(255,230,187,.09)"; texture.lineWidth = .65; texture.stroke();
        }
      } else if (index === 2) {
        for (let x = 0; x < size; x += 7) {
          texture.beginPath(); texture.moveTo(x + 1, 0); texture.bezierCurveTo(x - 2, 84, x + 3, 173, x + 1, size);
          texture.strokeStyle = x % 3 === 0 ? "rgba(245,199,160,.22)" : "rgba(47,31,37,.18)"; texture.lineWidth = x % 4 === 0 ? 2 : 1; texture.stroke();
        }
        for (let y = 0; y < size; y += 8) {
          texture.beginPath(); texture.moveTo(0, y + 1); texture.bezierCurveTo(81, y - 2, 172, y + 2, size, y + 1);
          texture.strokeStyle = y % 3 === 0 ? "rgba(240,190,146,.18)" : "rgba(33,27,30,.14)"; texture.lineWidth = y % 4 === 0 ? 2 : .8; texture.stroke();
        }
        for (let i = 0; i < 130; i += 1) {
          const x = random() * size, y = random() * size;
          texture.fillStyle = i % 3 ? "rgba(250,222,187,.2)" : "rgba(38,28,31,.18)"; texture.fillRect(x, y, .8, .8);
        }
      } else if (index === 3) {
        for (let i = 0; i < 40; i += 1) {
          const y = random() * size;
          texture.beginPath(); texture.moveTo(0, y); texture.bezierCurveTo(87, y + 1, 166, y - 1, size, y);
          texture.strokeStyle = i % 2 ? "rgba(242,216,158,.15)" : "rgba(39,36,27,.13)"; texture.lineWidth = .5 + random() * .8; texture.stroke();
        }
        for (let i = 0; i < 100; i += 1) {
          const x = random() * size, y = random() * size, r = .5 + random() * 2.2;
          texture.fillStyle = i % 3 ? "rgba(45,57,45,.16)" : "rgba(244,217,153,.18)";
          texture.beginPath(); texture.arc(x, y, r, 0, Math.PI * 2); texture.fill();
        }
      } else if (index === 4) {
        for (let i = -size; i < size * 2; i += 12) {
          texture.beginPath(); texture.moveTo(i, 0); texture.lineTo(i + size, size);
          texture.strokeStyle = i % 3 === 0 ? "rgba(228,255,247,.16)" : "rgba(90,174,198,.12)"; texture.lineWidth = .65; texture.stroke();
        }
        for (let i = 0; i < 54; i += 1) {
          const x = random() * size, y = random() * size;
          texture.fillStyle = "rgba(233,255,244,.35)"; texture.fillRect(x, y, .8 + random(), .8 + random());
        }
      } else {
        for (let i = 0; i < 240; i += 1) {
          const x = random() * size, y = random() * size, r = .4 + random() * 1.6;
          texture.fillStyle = i % 3 ? "rgba(112,214,230,.22)" : "rgba(222,154,236,.22)";
          texture.beginPath(); texture.arc(x, y, r, 0, Math.PI * 2); texture.fill();
        }
        for (let i = 0; i < 24; i += 1) {
          const x = random() * size, y = random() * size, r = 4 + random() * 13;
          texture.beginPath(); texture.arc(x, y, r, 0, Math.PI * 2);
          texture.strokeStyle = "rgba(144,205,232,.1)"; texture.lineWidth = .7; texture.stroke();
        }
      }
      return ctx.createPattern(tile, "repeat");
    });
  }

  function drawMaterialFinish(index) {
    const pattern = materialPatterns[index];
    if (!pattern) return;
    const sceneAlpha = ctx.globalAlpha;
    ctx.save();
    ctx.globalCompositeOperation = MATERIAL_BLEND_MODES[index];
    ctx.globalAlpha = sceneAlpha * MATERIAL_STRENGTHS[index] * (state.viewport.lowQuality ? .82 : 1);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }

  function drawSceneAtmosphere(index, time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    if (index === 0) {
      const light = ctx.createRadialGradient(421, 413, 12, 421, 413, 500);
      light.addColorStop(0, "rgba(255,225,159,.085)"); light.addColorStop(.5, "rgba(255,210,138,.035)"); light.addColorStop(1, "rgba(255,210,138,0)");
      ctx.fillStyle = light; ctx.fillRect(0, 0, 1000, 800);
    } else if (index === 1) {
      const haze = ctx.createLinearGradient(0, 285, 0, 510);
      haze.addColorStop(0, "rgba(255,232,184,0)"); haze.addColorStop(.48, "rgba(255,225,177,.11)"); haze.addColorStop(1, "rgba(255,225,177,0)");
      ctx.fillStyle = haze; ctx.fillRect(0, 250, WIDTH, 310);
    } else if (index === 2) {
      const warmHaze = ctx.createRadialGradient(807, 405, 22, 807, 405, 620);
      warmHaze.addColorStop(0, "rgba(255,194,157,.12)"); warmHaze.addColorStop(.52, "rgba(216,125,125,.055)"); warmHaze.addColorStop(1, "rgba(216,125,125,0)");
      ctx.fillStyle = warmHaze; ctx.fillRect(100, 80, 1400, 690);
    } else if (index === 3) {
      const glint = ctx.createRadialGradient(800, 455, 22, 800, 455, 590);
      glint.addColorStop(0, "rgba(149,221,192,.08)"); glint.addColorStop(.58, "rgba(205,163,90,.045)"); glint.addColorStop(1, "rgba(205,163,90,0)");
      ctx.fillStyle = glint; ctx.fillRect(180, 0, 1240, HEIGHT);
    } else if (index === 4) {
      const causticCount = state.viewport.lowQuality ? 2 : 4;
      for (let i = 0; i < causticCount; i += 1) {
        const x = 230 + (i + .5) * (1140 / causticCount) + Math.sin(time * .22 + i) * 24;
        const y = 330 + Math.cos(time * .18 + i * 1.4) * 80;
        const caustic = ctx.createRadialGradient(x, y, 0, x, y, 245);
        caustic.addColorStop(0, i % 2 ? "rgba(188,162,242,.065)" : "rgba(135,234,225,.07)");
        caustic.addColorStop(1, "rgba(153,221,231,0)");
        ctx.fillStyle = caustic; ctx.fillRect(x - 245, y - 245, 490, 490);
      }
    } else {
      const nebula = ctx.createRadialGradient(880, 424, 10, 880, 424, 660);
      nebula.addColorStop(0, "rgba(141,111,237,.09)"); nebula.addColorStop(.48, "rgba(70,189,213,.055)"); nebula.addColorStop(1, "rgba(70,189,213,0)");
      ctx.fillStyle = nebula; ctx.fillRect(220, 0, 1380, HEIGHT);
    }
    ctx.restore();
  }

  function drawScene(index, time, cameraX = 0, cameraY = 0) {
    if (index === 0) drawStudy(time);
    else if (index === 1) drawModelWorld(time);
    else if (index === 2) drawCarpetWorld(time);
    else if (index === 3) drawWatchWorld(time);
    else if (index === 4) drawCrystalWorld(time);
    else drawPigmentWorld(time);
    drawSceneAtmosphere(index, time);
    drawMaterialFinish(index);
    drawAmbient(index, time, cameraX, cameraY);
    drawInteractionEffects(index);
    drawAnchorMarker(index, time);
  }

  function drawAnchorMarker(index, time) {
    const color = SCENES[index].color;
    const hovered = state.pointer.hoverIndex === index;
    const pulse = 1 + Math.sin(time * 1.3) * (hovered ? .045 : .025);
    const sceneAlpha = ctx.globalAlpha;
    ctx.save();
    ctx.translate(800, 452);
    ctx.scale(pulse, pulse);
    ctx.globalAlpha = sceneAlpha * (hovered ? .72 : index === 5 ? .34 : .26);
    ctx.strokeStyle = color;
    ctx.lineWidth = hovered ? 1.7 : 1.1;
    ctx.setLineDash(hovered ? [] : [3, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 83 + Math.sin(time * 1.2) * 5, 48 + Math.sin(time * 1.2) * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = sceneAlpha * (hovered ? .38 : .25);
    for (let i = 0; i < 4; i += 1) {
      const angle = time * .18 + i * Math.PI / 2;
      const x = Math.cos(angle) * (hovered ? 97 : 92);
      const y = Math.sin(angle) * (hovered ? 56 : 53);
      circle(x, y, hovered ? 2.8 : 2.2, color);
    }
    if (hovered) {
      ctx.globalAlpha = sceneAlpha * .42;
      ctx.strokeStyle = "rgba(255,244,218,.86)";
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 101, 58, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // HUMAN SCALE — a lit Victorian room with its own tiny, recursively built study.
  function drawStudy(time) {
    rect(0, 0, WIDTH, HEIGHT, gradient(0, 0, WIDTH, HEIGHT, [[0, "#342923"], [.34, "#6b5642"], [.7, "#594638"], [1, "#252d28"]]));
    rect(0, 0, WIDTH, 87, gradient(0, 0, 0, 90, [[0, "#302923"], [.7, "#493b30"], [1, "#70604b"]]));
    rect(0, 78, WIDTH, 18, gradient(0, 78, 0, 96, [[0, "#b29367"], [.35, "#e0c59a"], [.54, "#8f7654"], [1, "#4b3b2e"]]));
    rect(0, 96, WIDTH, 12, "rgba(28,25,22,.5)");
    rect(0, 108, WIDTH, 480, gradient(0, 108, 0, 588, [[0, "#80694f"], [.36, "#725d48"], [.8, "#574838"], [1, "#443a31"]]));

    // Painted wall panels and carved rails.
    for (let x = 25; x < WIDTH; x += 266) {
      rect(x, 126, 2, 436, "rgba(223,192,143,.2)");
      rect(x + 8, 139, 1, 404, "rgba(33,28,24,.24)");
      ctx.strokeStyle = "rgba(228,197,151,.19)"; ctx.lineWidth = 1;
      ctx.strokeRect(x + 20, 152, 218, 365);
      ctx.strokeStyle = "rgba(39,31,25,.25)"; ctx.strokeRect(x + 25, 158, 208, 353);
      line(x + 8, 548, x + 254, 548, "rgba(222,191,143,.13)", 1);
    }
    rect(0, 570, WIDTH, 21, gradient(0, 570, 0, 592, [[0, "#30281f"], [.3, "#b18a56"], [.49, "#d0ad75"], [.6, "#4e3d2c"], [1, "#322b24"]]));

    drawStudyWindow(73, 127, 316, 407, time);
    drawLandscapeFrame(457, 139, 325, 229);
    drawBookshelf(1196, 119, 346, 424, time);
    drawWallClock(1028, 199, 47, time);

    // Afternoon sun and its long, gentle beam.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const beam = ctx.createLinearGradient(335, 265, 935, 747);
    beam.addColorStop(0, "rgba(255,223,156,.24)"); beam.addColorStop(.43, "rgba(255,213,139,.085)"); beam.addColorStop(1, "rgba(255,209,126,0)");
    path([[325, 254], [381, 264], [1116, 759], [810, 824]], beam);
    const soft = radial(552, 376, 5, 410, [[0, "rgba(254,220,153,.12)"], [1, "rgba(254,220,153,0)"]]);
    rect(275, 135, 900, 570, soft);
    ctx.restore();

    drawStudyFloor(time);
    drawStudyRug();
    drawStudyDesk(time);
    drawDeskDetails(time);
    drawMiniatureHouse(615, 334, 1.02, time);
    drawCurioCabinet(1113, 444, 213, 99, state.discovered);
    if (!state.discovered.has(0)) drawStudyCollectible(470, 533, time);
    drawStudyMoths(time);
    drawStudyDust(time);
  }

  function drawStudyWindow(x, y, width, height, time) {
    ctx.save();
    ctx.shadowColor = "rgba(12,13,12,.64)"; ctx.shadowBlur = 27; ctx.shadowOffsetX = 8; ctx.shadowOffsetY = 9;
    roundRect(x - 7, y - 7, width + 14, height + 14, 4, "#372c23", "#c6a46e", 3);
    ctx.restore();
    const ix = x + 13, iy = y + 15, iw = width - 26, ih = height - 30;
    rect(ix, iy, iw, ih, gradient(ix, iy, ix, iy + ih, [[0, "#8ac2c2"], [.42, "#d2d29c"], [1, "#dfb876"]]));
    circle(ix + 208, iy + 77, 35, radial(ix + 208, iy + 77, 0, 49, [[0, "rgba(255,247,202,.93)"], [.52, "rgba(255,234,177,.67)"], [1, "rgba(255,234,177,0)"]]));
    // A distant city garden, seen through old wavy glass.
    path([[ix, iy + 255], [ix + 36, iy + 226], [ix + 72, iy + 242], [ix + 105, iy + 213], [ix + 151, iy + 233], [ix + 199, iy + 210], [ix + iw, iy + 241], [ix + iw, iy + ih], [ix, iy + ih]], "#61745b");
    path([[ix, iy + 286], [ix + 69, iy + 257], [ix + 108, iy + 271], [ix + 171, iy + 247], [ix + 235, iy + 276], [ix + iw, iy + 258], [ix + iw, iy + ih], [ix, iy + ih]], "#425743");
    for (let i = 0; i < 9; i += 1) {
      const tx = ix + 18 + i * 31;
      const ty = iy + 295 + Math.sin(i * 1.7) * 12;
      ctx.fillStyle = i % 2 ? "#385044" : "#52684d";
      ctx.beginPath(); ctx.moveTo(tx, ty + 21); ctx.lineTo(tx + 15, ty - 29 - (i % 3) * 7); ctx.lineTo(tx + 31, ty + 21); ctx.closePath(); ctx.fill();
    }
    // The sash and its luminous brass hardware.
    rect(ix + iw / 2 - 5, iy, 10, ih, gradient(ix, iy, ix + 10, iy, [[0, "#49392a"], [.35, "#d6b77c"], [.65, "#f0d69b"], [1, "#55422e"]]));
    rect(ix, iy + ih * .48 - 4, iw, 9, gradient(ix, iy, ix, iy + 9, [[0, "#5b4934"], [.38, "#d7bd87"], [.62, "#f1d99f"], [1, "#57432e"]]));
    ctx.strokeStyle = "rgba(255,244,208,.2)"; ctx.lineWidth = 1; ctx.strokeRect(ix + 4, iy + 4, iw - 8, ih - 8);
    // Heavy velvet curtains.
    path([[x - 22, y - 4], [x + 57, y - 4], [x + 48, y + 71], [x + 72, y + 143], [x + 47, y + 249], [x + 69, y + 355], [x + 42, y + height + 12], [x - 18, y + height + 12]], gradient(x, y, x + 70, y, [[0, "#402c30"], [.24, "#774a43"], [.52, "#9b6453"], [.77, "#55363a"], [1, "#352b2b"]]));
    path([[x + width - 54, y - 4], [x + width + 26, y - 4], [x + width + 22, y + height + 9], [x + width - 41, y + height + 9], [x + width - 64, y + 355], [x + width - 38, y + 254], [x + width - 70, y + 148], [x + width - 45, y + 66]], gradient(x + width - 60, y, x + width + 20, y, [[0, "#332b2b"], [.23, "#714843"], [.55, "#a16a54"], [.78, "#63403b"], [1, "#33282a"]]));
    for (let i = 0; i < 4; i += 1) {
      line(x + 7 + i * 14, y + 20, x + 19 + i * 10, y + height - 10, "rgba(236,190,151,.14)", 2);
      line(x + width - 4 - i * 14, y + 14, x + width - 15 - i * 11, y + height - 10, "rgba(235,193,153,.12)", 2);
    }
    ctx.restore();
    rect(x - 17, y - 13, width + 34, 11, gradient(x, y - 13, x, y - 2, [[0, "#826747"], [.4, "#d4b681"], [.58, "#e6d09c"], [1, "#5d492f"]]));
    for (let i = 0; i < 7; i += 1) circle(x + 19 + i * 43, y + 2, 2, "#d5b375");
    line(x + 22, y + height + 5, x + width - 22, y + height + 5, "#dfbe81", 3);
  }

  function drawLandscapeFrame(x, y, width, height) {
    ctx.save(); ctx.shadowColor = "rgba(18,14,11,.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 7;
    rect(x, y, width, height, gradient(x, y, x + width, y + height, [[0, "#3c2e23"], [.18, "#d7b984"], [.29, "#775934"], [.45, "#f0d29a"], [.6, "#65492e"], [.8, "#d3b17b"], [1, "#34291f"]]));
    ctx.restore();
    rect(x + 13, y + 13, width - 26, height - 26, "#4f3a29", "rgba(38,30,24,.7)", 1);
    const ix = x + 22, iy = y + 22, iw = width - 44, ih = height - 44;
    rect(ix, iy, iw, ih, gradient(ix, iy, ix, iy + ih, [[0, "#9dc4bb"], [.48, "#d4c58d"], [1, "#89704a"]]));
    circle(ix + 227, iy + 48, 25, "rgba(248,226,161,.78)");
    path([[ix, iy + 128], [ix + 66, iy + 72], [ix + 117, iy + 121], [ix + 172, iy + 61], [ix + 243, iy + 124], [ix + iw, iy + 84], [ix + iw, iy + ih], [ix, iy + ih]], "#54674d");
    path([[ix, iy + 154], [ix + 61, iy + 128], [ix + 133, iy + 147], [ix + 193, iy + 112], [ix + iw, iy + 152], [ix + iw, iy + ih], [ix, iy + ih]], "#34483b");
    for (let i = 0; i < 7; i += 1) {
      const px = ix + 28 + i * 40, py = iy + 145 + Math.sin(i * 2) * 14;
      circle(px, py - 14, 12, i % 2 ? "#677857" : "#76664a");
      line(px, py - 7, px, py + 18, "#4e4230", 3);
    }
    ctx.strokeStyle = "rgba(252,234,192,.56)"; ctx.lineWidth = 1; ctx.strokeRect(x + 18, y + 18, width - 36, height - 36);
  }

  function drawBookshelf(x, y, width, height, time) {
    ctx.save(); ctx.shadowColor = "rgba(8,10,9,.6)"; ctx.shadowBlur = 30; ctx.shadowOffsetX = -8;
    rect(x, y, width, height, gradient(x, y, x + width, y, [[0, "#30251d"], [.12, "#99744c"], [.23, "#59412d"], [.8, "#382c22"], [1, "#1e2420"]]), "#be9860", 4);
    ctx.restore();
    rect(x + 16, y + 15, width - 32, height - 30, gradient(x, y, x + width, y, [[0, "#32271e"], [.6, "#4b3829"], [1, "#1d201d"]]));
    const shelfY = [y + 119, y + 246, y + 365];
    const bookPalette = ["#5e3c32", "#8b543c", "#34483e", "#a17845", "#394550", "#6a6446", "#9a7048", "#59352f", "#4a5c50"];
    shelfY.forEach((sy, row) => {
      rect(x + 7, sy, width - 14, 13, gradient(x, sy, x, sy + 13, [[0, "#b28b55"], [.35, "#604628"], [.62, "#dfbd7b"], [1, "#3e3021"]]));
      let bx = x + 24;
      for (let i = 0; i < 10; i += 1) {
        const bw = 17 + ((i * 19 + row * 11) % 13);
        const bh = 70 + ((i * 23 + row * 17) % 42);
        const by = sy - bh;
        rect(bx, by, bw, bh, gradient(bx, by, bx + bw, by, [[0, "rgba(22,21,18,.45)"], [.22, bookPalette[(i + row * 2) % bookPalette.length]], [.82, bookPalette[(i + row * 2 + 1) % bookPalette.length]], [1, "#2e2821"]]));
        line(bx + 4, by + 9, bx + bw - 4, by + 9, "rgba(231,194,127,.46)", 1);
        line(bx + 4, by + bh - 13, bx + bw - 4, by + bh - 13, "rgba(233,207,158,.21)", 1);
        if (i % 3 === 0) line(bx + bw / 2, by + 19, bx + bw / 2, by + bh - 21, "rgba(232,204,154,.2)", 1);
        bx += bw + 4;
      }
      if (row === 0) {
        rect(x + 35, sy - 105, 55, 75, "#6b583e", "#d1b17a", 2);
        rect(x + 42, sy - 98, 41, 61, gradient(x, sy, x, sy - 100, [[0, "#c7955c"], [1, "#3c5143"]]));
        circle(x + 61, sy - 67, 8, "#d7ae71");
        line(x + 61, sy - 61, x + 61, sy - 46, "#4a3726", 2);
      }
    });
    // A brass ornament on the highest shelf.
    circle(x + width - 73, y + 46 + Math.sin(time * .6) * 2, 22, radial(x + width - 77, y + 40, 2, 27, [[0, "#f4dfaa"], [.27, "#a68245"], [.72, "#49382a"], [1, "#b08c53"]]), "rgba(238,213,157,.67)", 1);
    rect(x + 36, y + height - 25, width - 72, 12, gradient(x, y, x, y + 12, [[0, "#d1af72"], [.45, "#674c30"], [1, "#31291f"]]));
  }

  function drawWallClock(x, y, radius, time) {
    ctx.save(); ctx.shadowColor = "rgba(15,12,10,.5)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
    circle(x, y, radius + 7, "#3c2c21", "#d4b377", 2);
    circle(x, y, radius, gradient(x - radius, y - radius, x + radius, y + radius, [[0, "#ead9ad"], [.5, "#96724a"], [1, "#493628"]]), "#2b2620", 2);
    circle(x, y, radius - 6, "#d9c79d", "rgba(92,67,42,.74)", 1);
    ctx.restore();
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12 - Math.PI / 2;
      circle(x + Math.cos(angle) * (radius - 12), y + Math.sin(angle) * (radius - 12), 1.4, "#584833");
    }
    const minute = time * .08;
    line(x, y, x + Math.sin(minute) * 27, y - Math.cos(minute) * 27, "#5a412b", 2);
    line(x, y, x + Math.sin(minute * .09) * 18, y - Math.cos(minute * .09) * 18, "#352c23", 3);
    circle(x, y, 3, "#af814a");
    ctx.beginPath(); ctx.arc(x, y - radius - 3, 10, 0, Math.PI); ctx.strokeStyle = "#c09a63"; ctx.lineWidth = 3; ctx.stroke();
  }

  function drawStudyFloor(time) {
    rect(0, 591, WIDTH, 309, gradient(0, 591, 0, 900, [[0, "#514234"], [.3, "#514031"], [.65, "#332c24"], [1, "#1e2925"]]));
    for (let row = 0; row < 8; row += 1) {
      const y = 606 + row * row * 3.05;
      line(0, y, WIDTH, y + (row % 2 ? 4 : -2), row % 2 ? "rgba(203,164,104,.13)" : "rgba(30,26,21,.38)", 2);
      const shift = row % 2 ? 240 : 0;
      for (let x = -180 + shift; x < WIDTH; x += 480) line(x, y, x - 72, Math.min(900, y + 80), "rgba(28,25,21,.32)", 2);
    }
    ctx.save(); ctx.globalAlpha *= .17;
    for (let i = 0; i < 14; i += 1) {
      const x = (i * 131 + time * 8) % WIDTH;
      line(x, 614 + (i % 4) * 60, x + 82, 617 + (i % 4) * 60, "#e5bf83", .6);
    }
    ctx.restore();
  }

  function drawStudyRug() {
    ctx.save();
    ctx.shadowColor = "rgba(17,15,12,.48)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 13;
    path([[332, 634], [1236, 617], [1456, 796], [172, 832]], gradient(0, 625, 0, 830, [[0, "#392b2c"], [.3, "#763e38"], [.62, "#a05d45"], [1, "#4c3531"]]), "#c29a62", 4);
    ctx.restore();
    path([[365, 653], [1214, 638], [1401, 778], [219, 809]], null, "rgba(228,190,125,.62)", 2);
    path([[391, 669], [1191, 655], [1364, 762], [254, 792]], null, "rgba(218,183,118,.34)", 1);
    // Repeated medallions taper into the rug's perspective.
    for (let i = 0; i < 9; i += 1) {
      const fraction = i / 8;
      const y = 683 + fraction * 101;
      const left = lerp(450, 272, fraction), right = lerp(1142, 1343, fraction);
      const size = 24 + fraction * 21;
      for (let x = left; x < right; x += 93 - fraction * 16) {
        ctx.save(); ctx.translate(x, y); ctx.scale(1.35, .57); ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = "rgba(221,177,107,.37)"; ctx.lineWidth = 2; ctx.strokeRect(-size / 2, -size / 2, size, size);
        ctx.strokeStyle = "rgba(42,34,30,.43)"; ctx.lineWidth = 1; ctx.strokeRect(-size / 4, -size / 4, size / 2, size / 2);
        ctx.restore();
      }
    }
    for (let i = 0; i < 28; i += 1) {
      const x = 370 + i * 31;
      line(x, 651 + Math.sin(i) * 1.5, x + 11, 800 + (i % 3) * 2, "rgba(229,192,133,.2)", 1);
    }
  }

  function drawStudyDesk(time) {
    ctx.save(); ctx.shadowColor = "rgba(7,9,8,.65)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 22;
    path([[151, 527], [1419, 510], [1512, 576], [96, 599]], gradient(0, 516, 0, 612, [[0, "#835d38"], [.24, "#c39457"], [.47, "#5a3d28"], [.65, "#a77d4c"], [1, "#30271f"]]), "#dfbd7f", 3);
    ctx.restore();
    // The substantial carved apron and its turned legs establish room-scale depth.
    path([[98, 592], [1508, 572], [1484, 625], [124, 658]], gradient(0, 590, 0, 660, [[0, "#684729"], [.2, "#382b21"], [.5, "#815d36"], [.72, "#33271f"], [1, "#201e1a"]]), "rgba(206,164,101,.72)", 2);
    for (let i = 0; i < 8; i += 1) {
      const x = 130 + i * 185;
      line(x, 602 - i * 1.5, x + 4, 643 - i * 1.4, "rgba(227,189,126,.22)", 2);
    }
    path([[162, 641], [224, 638], [240, 900], [179, 900]], gradient(0, 641, 0, 900, [[0, "#6c4b2e"], [.26, "#b08148"], [.49, "#4b3627"], [.7, "#2e2921"], [1, "#171e1b"]]));
    path([[1368, 633], [1431, 630], [1490, 900], [1424, 900]], gradient(1368, 633, 1450, 900, [[0, "#65462d"], [.3, "#aa7943"], [.6, "#402e24"], [1, "#1b211c"]]));
    // Fine grain across the polished tabletop.
    for (let i = 0; i < 22; i += 1) {
      const y = 533 + i * 2.1;
      const x = 197 + ((i * 67) % 170);
      line(x, y, 1360 - (i * 27) % 240, y - 9, `rgba(242,202,135,${i % 3 === 0 ? .09 : .045})`, 1);
    }
    path([[104, 600], [1490, 580], [1494, 589], [105, 610]], "rgba(239,205,143,.25)");
  }

  function drawDeskDetails(time) {
    // Open notebook and fountain pen on the left side of the worktable.
    path([[246, 532], [382, 524], [427, 557], [286, 570]], "#ddc99c", "rgba(55,43,31,.55)", 2);
    path([[286, 570], [427, 557], [427, 570], [290, 584]], "#69513a");
    line(385, 526, 390, 558, "rgba(92,70,45,.8)", 2);
    for (let i = 0; i < 5; i += 1) line(302, 540 + i * 5, 369 + i * 2, 535 + i * 5, "rgba(102,87,66,.45)", .7);
    line(442, 544, 514, 535, "#242622", 4);
    path([[509, 535], [526, 533], [515, 541]], "#d9b374");
    circle(443, 544, 3, "#bd9b64");

    // A small ceramic ink pot, casting a warm highlight.
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.32)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ellipse(1297, 542, 27, 9, "#313a37", "#ba9761", 1.5);
    rect(1270, 512, 54, 31, gradient(1270, 512, 1324, 512, [[0, "#26322f"], [.3, "#879b89"], [.62, "#33403a"], [1, "#1d2724"]]));
    ellipse(1297, 512, 27, 8, "#1d2825", "#c4a06a", 1.2);
    ctx.restore();
    line(1283, 516, 1310, 516, "rgba(209,182,129,.42)", 1);
    for (let i = 0; i < 4; i += 1) {
      const x = 521 + i * 19;
      line(x, 551, x + Math.sin(time + i) * 7, 542, "rgba(231,200,143,.28)", .6);
    }
  }

  function drawMiniatureHouse(x, y, scale, time) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.save();
    ctx.shadowColor = "rgba(12,12,10,.53)"; ctx.shadowBlur = 19; ctx.shadowOffsetY = 11;
    path([[-28, 183], [327, 183], [365, 205], [8, 216]], gradient(0, 183, 0, 219, [[0, "#d5ad6e"], [.25, "#62442d"], [.52, "#c99a58"], [1, "#392c21"]]), "#e0bc79", 2);
    ctx.restore();
    // The tiny house's own rear wall and cutaway rooms.
    path([[7, 31], [148, -42], [298, 31], [298, 169], [7, 169]], gradient(0, 0, 320, 180, [[0, "#8d573e"], [.42, "#b7774d"], [.75, "#71473a"], [1, "#3d352c"]]), "#3b2d25", 3);
    path([[7, 31], [148, -42], [298, 31], [271, 47], [148, -12], [30, 48]], gradient(0, -40, 0, 46, [[0, "#46332c"], [.35, "#915743"], [.6, "#c18156"], [1, "#50362f"]]), "#d3a46b", 2);
    // Roof tiles, all drawn in a restrained, hand-built rhythm.
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 7; column += 1) {
        const rx = 35 + column * 17 + row * 14;
        const ry = -13 + row * 13 + column * 4;
        if (rx + 13 < 148 + (ry + 42) * 1.55) line(rx, ry, rx + 11, ry + 5, "rgba(231,177,121,.38)", 1);
      }
    }
    // Open face of the architectural model.
    rect(21, 47, 263, 115, gradient(20, 50, 20, 164, [[0, "#c38b5a"], [.38, "#8e5b40"], [1, "#473c31"]]), "rgba(230,186,125,.6)", 2);
    rect(32, 57, 241, 95, "#79604b");
    // Upper rooms with wallpaper and brass-edged windows.
    rect(39, 64, 98, 75, gradient(39, 64, 39, 139, [[0, "#d8bd8d"], [.45, "#c7a87a"], [1, "#8b7354"]]));
    rect(168, 64, 96, 75, gradient(168, 64, 168, 139, [[0, "#d3bc8d"], [.45, "#bf9e6d"], [1, "#826b4d"]]));
    for (let i = 0; i < 6; i += 1) {
      line(42 + i * 17, 64, 42 + i * 17, 139, "rgba(101,72,55,.18)", .7);
      line(172 + i * 16, 64, 172 + i * 16, 139, "rgba(101,72,55,.18)", .7);
    }
    drawTinyWindow(57, 81, 47, 42);
    drawTinyWindow(195, 81, 43, 42);
    // The center is cut away to expose a miniature study, not a printed façade.
    rect(111, 74, 73, 78, "#322b24", "#d0aa70", 2);
    rect(117, 80, 61, 48, gradient(117, 80, 117, 128, [[0, "#a8b9a3"], [.48, "#8a9978"], [1, "#594a35"]]));
    path([[117, 110], [132, 94], [145, 105], [160, 91], [178, 111], [178, 128], [117, 128]], "#566b50");
    rect(126, 110, 5, 17, "#46392b"); rect(158, 109, 5, 19, "#493a2b");
    path([[121, 135], [171, 135], [166, 144], [124, 144]], "#513927");
    rect(131, 126, 31, 3, "#b48c54");
    // A very small copy of the very same house, on the tiny desk.
    path([[144, 123], [150, 117], [157, 123], [157, 130], [144, 130]], "#8c5b41");
    path([[142, 123], [150, 115], [159, 123]], "#47342c");
    rect(147, 125, 3, 5, "#e6bd75");
    // Lower story, central door, carved beams and foundation.
    rect(21, 151, 263, 13, gradient(21, 151, 21, 164, [[0, "#cfaa6a"], [.4, "#60432d"], [.7, "#b88d54"], [1, "#3d3025"]]));
    rect(26, 45, 12, 121, "rgba(65,42,32,.62)");
    rect(267, 45, 12, 121, "rgba(64,42,31,.62)");
    rect(137, 132, 28, 31, gradient(137, 132, 165, 132, [[0, "#473326"], [.5, "#9a6b3b"], [1, "#332820"]]), "#d4ad72", 1.5);
    circle(159, 148, 1.7, "#f0d38f");
    rect(47, 134, 14, 26, "#473428");
    rect(239, 134, 14, 26, "#493629");
    for (let i = 0; i < 5; i += 1) {
      const x0 = 47 + i * 49;
      line(x0, 157, x0 + 20, 157, "rgba(232,190,131,.34)", .8);
    }
    // Side wall and roof edge add a little architectural perspective.
    path([[298, 31], [327, 42], [327, 169], [298, 169]], gradient(298, 31, 327, 31, [[0, "#9e6847"], [.5, "#503b30"], [1, "#332b25"]]), "#3d3028", 2);
    path([[148, -42], [178, -32], [327, 42], [298, 31]], gradient(148, -42, 327, 42, [[0, "#bd8253"], [.45, "#714339"], [1, "#382b28"]]), "#d2a36c", 1);
    for (let i = 0; i < 8; i += 1) line(306, 55 + i * 13, 322, 61 + i * 13, "rgba(231,183,129,.25)", .7);
    // Small warm lamps turn in the model's windows.
    const lit = .68 + .2 * Math.sin(time * 1.4);
    circle(80, 101, 4, `rgba(255,226,152,${lit})`);
    circle(216, 101, 4, `rgba(255,226,152,${.55 + .25 * Math.sin(time * 1.1 + 1)})`);
    // Entrance steps.
    for (let i = 0; i < 3; i += 1) path([[119 + i * 6, 167 + i * 6], [183 - i * 5, 167 + i * 6], [193 - i * 5, 171 + i * 6], [113 + i * 6, 171 + i * 6]], i % 2 ? "#8e6941" : "#c09a61", "rgba(45,34,25,.4)", .7);
    ctx.restore();
  }

  function drawTinyWindow(x, y, width, height) {
    rect(x - 3, y - 3, width + 6, height + 6, "#65452f", "#d7b47a", 2);
    rect(x, y, width, height, gradient(x, y, x, y + height, [[0, "#a7c4b6"], [.5, "#d6c88b"], [1, "#78906b"]]));
    path([[x, y + height - 10], [x + width * .37, y + height - 24], [x + width * .68, y + height - 9], [x + width, y + height - 22], [x + width, y + height], [x, y + height]], "#546349");
    line(x + width / 2, y, x + width / 2, y + height, "#7f6241", 2);
    line(x, y + height / 2, x + width, y + height / 2, "#7f6241", 2);
  }

  function drawCurioCabinet(x, y, width, height, found) {
    // The original room's six objects acquire physical shelves as they are found.
    ctx.save(); ctx.shadowColor = "rgba(8,10,8,.5)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    roundRect(x, y, width, height, 3, gradient(x, y, x + width, y + height, [[0, "#392c22"], [.12, "#c6a16b"], [.24, "#4a3827"], [.8, "#2c2922"], [1, "#a98350"]]), "#d4b274", 2);
    ctx.restore();
    rect(x + 8, y + 8, width - 16, height - 16, "rgba(24,35,32,.85)", "rgba(241,218,174,.35)", 1);
    rect(x + 14, y + 45, width - 28, 3, "#b8935d");
    rect(x + 14, y + 73, width - 28, 3, "#b8935d");
    for (let i = 0; i < SCENES.length; i += 1) {
      const col = i % 3, row = Math.floor(i / 3);
      const px = x + 29 + col * 74;
      const py = y + 28 + row * 29;
      if (found.has(i)) drawRelic(i, px, py, .68);
      else {
        circle(px, py, 5, "rgba(216,191,145,.12)", "rgba(219,195,151,.28)", 1);
      }
    }
    ctx.strokeStyle = "rgba(221,207,178,.24)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 14, y + 14); ctx.lineTo(x + width - 14, y + 14); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= .2;
    path([[x + 12, y + 10], [x + width * .54, y + 10], [x + width * .4, y + height - 10], [x + 12, y + height - 10]], "rgba(226,238,211,.27)");
    ctx.restore();
    label("THE LITTLE CABINET", x + width / 2, y + height + 15, "700 7px system-ui, sans-serif", "rgba(238,220,187,.58)", "center");
  }

  function drawRelic(index, x, y, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.shadowColor = SCENES[index].color; ctx.shadowBlur = 9;
    if (index === 0) {
      path([[-8, 1], [-7, -5], [-4, -9], [4, -9], [7, -5], [8, 1], [4, 8], [-4, 8]], "#d7b56e", "#f4dda1", 1);
      ellipse(0, -6, 5, 2, "#f4d991", "#886c3d", .8);
      line(-4, 3, 4, 3, "#8d6e3d", 1);
    } else if (index === 1) {
      path([[-6, -7], [6, -7], [5, 6], [-5, 6]], "#72c4cb", "#d2f2e5", 1);
      line(-9, -8, 9, -8, "#e6c484", 2); line(-8, -11, 8, -11, "#e4c17b", 1.4);
      circle(0, 0, 2, "#d6f8ef");
    } else if (index === 2) {
      circle(0, 0, 8, radial(0, 0, 0, 9, [[0, "#f2e7b0"], [.55, "#77c8b6"], [1, "#336a5e"]]), "#d6efd1", 1);
      circle(-2, -2, 2, "rgba(255,255,225,.8)");
    } else if (index === 3) {
      drawGear(0, 0, 9, 10, 0, "#d5a859", "#f5d58f", .4);
    } else if (index === 4) {
      path([[0, -11], [4, -4], [8, 1], [3, 7], [0, 11], [-4, 5], [-8, 1], [-3, -5]], gradient(-8, -10, 8, 10, [[0, "#e9e5ff"], [.4, "#98c9e4"], [1, "#8a75bd"]]), "#ddedee", 1);
      line(0, -8, 0, 7, "rgba(255,255,255,.58)", .8);
    } else {
      circle(0, 0, 8, "#7de0e8", "#d8ffff", 1);
      for (let i = 0; i < 4; i += 1) {
        const angle = i * Math.PI / 2;
        line(Math.cos(angle) * 3, Math.sin(angle) * 3, Math.cos(angle) * 14, Math.sin(angle) * 14, "#a5f8f0", 1.2);
      }
      circle(0, 0, 3, "#e0ffff");
    }
    ctx.restore();
  }

  function drawStudyCollectible(x, y, time) {
    const bob = Math.sin(time * 1.1) * 2;
    glow(x, y - 6 + bob, 43, "rgba(244,205,130,ALPHA)", .26);
    ctx.save(); ctx.translate(x, y + bob);
    ellipse(0, 8, 20, 5, "rgba(22,20,16,.33)");
    path([[-12, 2], [-10, -9], [-6, -16], [6, -16], [10, -9], [12, 2], [7, 9], [-7, 9]], gradient(-12, -15, 12, 8, [[0, "#eed99c"], [.22, "#a78249"], [.58, "#e1c078"], [1, "#5c492f"]]), "#e2c98a", 1);
    ellipse(0, -12, 6, 2.4, "#f5dea3", "#725933", 1);
    line(-7, -1, 7, -1, "rgba(72,51,31,.68)", 1);
    for (let i = 0; i < 3; i += 1) line(-5 + i * 5, -9, -5 + i * 5, 0, "rgba(250,230,182,.33)", .7);
    circle(0, -19, 1.5, "#fff0bd");
    ctx.restore();
  }

  function drawStudyDust(time) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const moteCount = state.viewport.lowQuality ? 20 : 32;
    for (let i = 0; i < moteCount; i += 1) {
      const x = (230 + (i * 137 + time * (5 + (i % 3))) % 830);
      const y = (220 + (i * 71 - time * (3 + (i % 5)) + 720) % 560);
      const a = .12 + .25 * (Math.sin(time * 1.2 + i) + 1) / 2;
      circle(x, y, .8 + (i % 3) * .35, `rgba(255,223,157,${a})`);
    }
    ctx.restore();
  }

  function drawStudyMoths(time) {
    STUDY_MOTHS.forEach(([x, y, scale, phase], i) => {
      drawMoth(x + Math.sin(time * .36 + phase) * 26, y + Math.cos(time * .47 + phase) * 17, scale, time + i * 2, "rgba(235,211,166,.76)");
    });
  }

  // MINIATURE MODEL — dense little architecture, a working street and its own residents.
  function drawModelWorld(time) {
    rect(0, 0, WIDTH, HEIGHT, gradient(0, 0, 0, HEIGHT, [[0, "#dfb98a"], [.22, "#c59b71"], [.47, "#7c5944"], [.7, "#523b32"], [1, "#292b27"]]));
    circle(1194, 184, 73, radial(1194, 184, 0, 104, [[0, "rgba(255,224,158,.63)"], [.45, "rgba(255,212,147,.25)"], [1, "rgba(255,209,145,0)"]]));
    // Painted horizon and little rooflines beyond the model's edge.
    path([[0, 332], [125, 278], [280, 312], [442, 245], [579, 294], [711, 239], [844, 290], [1017, 246], [1163, 291], [1327, 235], [1600, 300], [1600, 476], [0, 476]], gradient(0, 250, 0, 485, [[0, "#8a7359"], [.52, "#a78a64"], [1, "#695340"]]));
    for (let i = 0; i < 30; i += 1) {
      const x = i * 59 - 25, y = 320 + Math.sin(i * 2.4) * 28;
      const height = 39 + (i % 5) * 11;
      rect(x, y - height, 22 + (i % 4) * 4, height, i % 2 ? "rgba(68,78,60,.43)" : "rgba(118,103,74,.47)");
      path([[x - 4, y - height], [x + 11, y - height - 19 - (i % 3) * 7], [x + 28, y - height]], i % 2 ? "rgba(62,68,52,.66)" : "rgba(102,75,56,.64)");
    }
    // Receding lanes in model-room perspective.
    path([[0, 374], [1600, 371], [1600, 900], [0, 900]], gradient(0, 370, 0, 900, [[0, "#8e7556"], [.25, "#aa8a5f"], [.55, "#8f6949"], [1, "#493a31"]]));
    path([[686, 386], [907, 386], [1516, 900], [91, 900]], gradient(770, 390, 840, 900, [[0, "#c4a16e"], [.4, "#d8b983"], [.72, "#b99466"], [1, "#70513d"]]));
    // Cobble perspective grid.
    for (let row = 0; row < 12; row += 1) {
      const p = row / 11;
      const y = 392 + p * p * 504;
      line(0, y, WIDTH, y + 5, `rgba(75,51,37,${.22 + p * .16})`, 1 + p * 1.1);
      const tile = 80 + p * 32;
      const offset = row % 2 ? tile / 2 : 0;
      for (let x = -tile + offset; x < WIDTH; x += tile) line(x, y, x + Math.sin(x * .02) * 12, Math.min(900, y + 23 + p * 14), "rgba(238,207,153,.16)", 1);
    }
    // Outer wall edge reads as the carved boundary of the architectural model.
    path([[0, 0], [183, 0], [197, 566], [0, 621]], gradient(0, 0, 197, 0, [[0, "#42322a"], [.45, "#a2794c"], [.62, "#544032"], [1, "#2b2925"]]));
    path([[1600, 0], [1425, 0], [1404, 565], [1600, 626]], gradient(1400, 0, 1600, 0, [[0, "#2d2924"], [.3, "#79553b"], [.57, "#ad7f4c"], [1, "#362b27"]]));
    // Neighbourhood rows, progressively smaller toward the square.
    drawTownHouse(90, 334, 217, 237, "#c39a70", "#753f35", "#76533b", 0);
    drawTownHouse(324, 312, 201, 226, "#c7a17a", "#944b3a", "#71513d", 1);
    drawTownHouse(1045, 302, 225, 246, "#c6ad83", "#795140", "#745740", 2);
    drawTownHouse(1293, 327, 216, 238, "#b9966d", "#9b563d", "#71503b", 0);
    drawTownHouse(432, 367, 155, 191, "#dfc194", "#825043", "#8b6343", 1);
    drawTownHouse(1013, 361, 167, 204, "#d7ba8d", "#674739", "#766047", 2);
    drawTownHouse(572, 289, 133, 162, "#b48d67", "#783f36", "#654637", 0);
    drawTownHouse(895, 285, 131, 164, "#c2a177", "#934d3c", "#65503a", 2);
    drawClockTower(time);
    // A public square with a small, woven threshold at the center.
    drawModelSquare(time);
    drawTownPeople(time);
    drawStreetLamp(1110, 552, time);
    if (!state.discovered.has(1)) drawTownCollectible(1192, 583, time);
    // A thin wooden model edge grounds the tiny town.
    path([[0, 795], [1600, 786], [1600, 900], [0, 900]], gradient(0, 790, 0, 900, [[0, "rgba(96,63,42,.45)"], [.14, "#6f4933"], [.37, "#a27647"], [.48, "#4e382c"], [1, "#272724"]]));
    line(0, 801, WIDTH, 792, "rgba(235,194,128,.58)", 2);
  }

  function drawTownHouse(x, y, width, height, front, roof, side, style = 0) {
    const depth = width * .17;
    ctx.save(); ctx.shadowColor = "rgba(36,24,18,.34)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8;
    path([[x + width, y + height * .11], [x + width + depth, y + height * .18], [x + width + depth, y + height], [x + width, y + height * .94]], side);
    rect(x, y + height * .12, width, height * .82, gradient(x, y, x + width, y, [[0, "rgba(56,43,32,.24)"], [.22, front], [.75, front], [1, "rgba(60,43,31,.22)"]]));
    path([[x - 13, y + height * .15], [x + width * .5, y - height * .15], [x + width + 13, y + height * .15], [x + width, y + height * .24], [x + width * .5, y + height * .02], [x, y + height * .24]], gradient(x, y - height * .2, x, y + 24, [[0, roof], [.48, "#b4754e"], [1, "#563b31"]]), "#e0ba83", 1.3);
    ctx.restore();
    // Roof seams and a clay chimney.
    for (let i = 0; i < 6; i += 1) {
      const px = x + 16 + i * (width - 30) / 5;
      const topY = y + height * .15 - Math.min((px - x) / width, 1 - (px - x) / width) * height * .58;
      line(px, topY + 3, px + 8, y + height * .23, "rgba(246,190,129,.27)", 1);
    }
    rect(x + width * .73, y - 20, 17, 42, "#755140", "rgba(228,184,131,.36)", 1);
    // Upper and lower windows, with ledges, mullions, and warm interiors.
    const cols = style === 1 ? 3 : 2;
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const wx = x + 20 + col * (width - 40) / cols;
        const wy = y + height * .34 + row * height * .28;
        const ww = Math.min(32, width / 5), wh = height * .16;
        rect(wx - 3, wy - 3, ww + 6, wh + 6, "#49372b", "#d9b176", 1.3);
        rect(wx, wy, ww, wh, ((col + row + style) % 3 === 0) ? "#f0c77d" : gradient(wx, wy, wx, wy + wh, [[0, "#718c83"], [.55, "#c9ae79"], [1, "#845843"]]));
        line(wx + ww / 2, wy, wx + ww / 2, wy + wh, "rgba(68,50,34,.8)", 1.5);
        line(wx, wy + wh / 2, wx + ww, wy + wh / 2, "rgba(68,50,34,.72)", 1.2);
        rect(wx - 4, wy + wh + 2, ww + 8, 4, "#d0a46b");
      }
    }
    const doorX = x + width * .44;
    rect(doorX, y + height * .69, width * .18, height * .25, "#46372b", "#d8ad6f", 1.2);
    rect(doorX + 5, y + height * .7, width * .18 - 10, height * .22, gradient(doorX, y, doorX + width * .18, y, [[0, "#78523a"], [.5, "#b27b4b"], [1, "#4d382c"]]));
    circle(doorX + width * .15, y + height * .83, 2, "#eed394");
    for (let row = 0; row < 4; row += 1) line(x + 6, y + height * .95 + row * 2.7, x + width + depth, y + height * .95 + row * 2.7, "rgba(53,40,29,.38)", .8);
    // Masonry details.
    for (let i = 0; i < 7; i += 1) line(x + 8, y + height * .3 + i * 11, x + width - 6, y + height * .3 + i * 11, "rgba(81,54,38,.1)", 1);
    circle(x + width * .23, y + height * .21, 5, "#88a078");
    line(x + width * .23, y + height * .24, x + width * .23, y + height * .34, "#51412f", 2);
  }

  function drawClockTower(time) {
    const x = 741, y = 179, width = 119, height = 235;
    ctx.save(); ctx.shadowColor = "rgba(43,29,22,.37)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    path([[x, y + 40], [x + width, y + 40], [x + width - 8, y + height], [x + 8, y + height]], gradient(x, y, x + width, y, [[0, "#b28e65"], [.3, "#e4c493"], [.72, "#b58b5f"], [1, "#745543"]]), "#604638", 2);
    path([[x - 11, y + 43], [x + width / 2, y - 17], [x + width + 11, y + 43]], gradient(x, y - 17, x, y + 50, [[0, "#654037"], [.45, "#a65f46"], [1, "#49352f"]]), "#e2bc82", 2);
    ctx.restore();
    path([[x + 31, y + 39], [x + width / 2, y + 13], [x + width - 31, y + 39]], "#514338");
    drawTownClock(x + width / 2, y + 81, 31, time);
    for (let side = 0; side < 2; side += 1) {
      const wx = x + 18 + side * 56;
      rect(wx, y + 130, 31, 51, "#554336", "#e1bd83", 2);
      rect(wx + 4, y + 134, 23, 42, "#b78b58");
      line(wx + 15, y + 134, wx + 15, y + 176, "#554230", 2);
      circle(wx + 15, y + 147, 4, "rgba(255,220,142,.8)");
    }
    rect(x + width / 2 - 15, y + 181, 30, 54, "#523b2e", "#d5b17a", 2);
    path([[x + 13, y + height], [x + width - 13, y + height], [x + width + 21, y + height + 30], [x - 17, y + height + 30]], "#75563c", "#d1ac74", 2);
    // Slow revolving vane.
    ctx.save(); ctx.translate(x + width / 2, y - 28); ctx.rotate(time * .23);
    line(-32, 0, 32, 0, "#47382b", 2); line(0, -28, 0, 28, "#47382b", 2);
    path([[0, -28], [7, -18], [0, -8], [-7, -18]], "#e1c27f"); path([[32, 0], [21, 7], [11, 0], [21, -7]], "#e1c27f");
    circle(0, 0, 4, "#ead49d"); ctx.restore();
  }

  function drawTownClock(x, y, radius, time) {
    circle(x, y, radius + 4, "#44382d", "#e5c281", 2);
    circle(x, y, radius - 4, "#d8c393", "#5b4834", 1);
    for (let i = 0; i < 12; i += 1) {
      const angle = i * Math.PI / 6 - Math.PI / 2;
      circle(x + Math.cos(angle) * (radius - 9), y + Math.sin(angle) * (radius - 9), 1.4, "#564730");
    }
    line(x, y, x + Math.sin(time * .06) * 15, y - Math.cos(time * .06) * 15, "#43382b", 1.8);
    line(x, y, x + Math.sin(time * .005) * 8, y - Math.cos(time * .005) * 8, "#43382b", 2.4);
    circle(x, y, 2.2, "#8b663e");
  }

  function drawModelSquare(time) {
    ellipse(800, 491, 211, 98, "rgba(42,31,24,.28)");
    ctx.save(); ctx.translate(800, 458); ctx.scale(1.48, .58); ctx.rotate(Math.PI / 4);
    rect(-110, -110, 220, 220, gradient(-110, -110, 110, 110, [[0, "#9d7151"], [.48, "#d3ab71"], [1, "#74513b"]]), "#58402e", 5);
    for (let i = 0; i < 13; i += 1) {
      ctx.strokeStyle = i % 2 ? "rgba(86,52,34,.55)" : "rgba(238,206,151,.57)";
      ctx.lineWidth = 2; ctx.strokeRect(-96 + i * 15, -96 + i * 12, 192 - i * 24, 192 - i * 24);
    }
    ctx.restore();
    // The carpet tuft catches the eye as the road's next landscape.
    glow(800, 438, 90, "rgba(220,188,125,ALPHA)", .22);
    ellipse(800, 468, 53, 25, "#49342d", "#dfbd80", 2);
    ellipse(800, 463, 43, 19, "#98563e", "#d8ae70", 2);
    for (let i = 0; i < 19; i += 1) {
      const dx = -38 + i * 4.2;
      const height = 12 + Math.sin(i * 1.7 + time * .8) * 6;
      ctx.beginPath(); ctx.moveTo(800 + dx, 460); ctx.quadraticCurveTo(800 + dx + 5, 447 - height, 800 + dx + Math.sin(time + i) * 5, 436 - height); ctx.strokeStyle = i % 3 ? "#bd8058" : "#e2b972"; ctx.lineWidth = 2; ctx.stroke();
    }
    for (let i = 0; i < 10; i += 1) {
      const angle = i * Math.PI * 2 / 10 + time * .12;
      circle(800 + Math.cos(angle) * 67, 460 + Math.sin(angle) * 31, 2, "rgba(247,221,161,.62)");
    }
    label("THE WOVEN COMMON", 800, 527, "700 8px system-ui, sans-serif", "rgba(245,224,184,.65)", "center");
  }

  function drawTownPeople(time) {
    TOWN_PEOPLE.forEach((person, i) => {
      const x = person.x + Math.sin(time * .45 + person.phase) * 8;
      const y = person.y + Math.abs(Math.sin(time * 3 + person.phase)) * 2;
      const s = person.scale;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ellipse(0, 13, 9, 3, "rgba(32,25,20,.35)");
      line(-2, 1, -4 + Math.sin(time * 3 + i) * 2, 12, "#403327", 2);
      line(2, 1, 4 - Math.sin(time * 3 + i) * 2, 12, "#403327", 2);
      path([[-6, -7], [6, -7], [7, 5], [2, 8], [-5, 5]], i % 2 ? "#3e5c52" : "#875446");
      circle(0, -11, 3.2, "#c38c5c");
      path([[-5, -14], [0, -20], [6, -14]], i % 2 ? "#49392b" : "#d0a36b");
      line(-5, -4, -10, 1 + Math.sin(time * 2 + i) * 2, "#ba8755", 1.2);
      ctx.restore();
    });
    // A pair of model birds crosses the square, very slowly.
    for (let i = 0; i < 3; i += 1) {
      const x = (420 + i * 61 + time * 15) % 1180;
      const y = 274 + Math.sin(time * .8 + i * 2) * 9;
      const wing = Math.sin(time * 8 + i) * 5;
      line(x - 8, y + wing, x, y, "#44382f", 1.5); line(x, y, x + 8, y + wing, "#44382f", 1.5);
    }
  }

  function drawStreetLamp(x, y, time) {
    line(x, y - 92, x, y + 24, "#49362a", 6);
    line(x - 7, y - 90, x + 7, y - 90, "#d1a56b", 2);
    rect(x - 12, y - 88, 24, 26, gradient(x - 12, y, x + 12, y, [[0, "#5b4130"], [.35, "#dbb772"], [.5, "#f6df9c"], [1, "#49362b"]]), "#3e3027", 1.5);
    path([[x - 17, y - 89], [x, y - 101], [x + 17, y - 89]], "#5a4131", "#deb879", 1);
    path([[x - 12, y - 62], [x + 12, y - 62], [x, y - 50]], "#59412e", "#d8b16f", 1);
    glow(x, y - 74, 48, "rgba(250,207,119,ALPHA)", .2 + .04 * Math.sin(time * 2));
  }

  function drawTownCollectible(x, y, time) {
    const bob = Math.sin(time * 1.5) * 3;
    glow(x, y - 28 + bob, 52, "rgba(131,214,219,ALPHA)", .38);
    ctx.save(); ctx.translate(x, y + bob);
    path([[-11, -24], [-7, -32], [7, -32], [11, -24], [8, 4], [-8, 4]], gradient(-11, -31, 11, -31, [[0, "#275b5e"], [.4, "#7ad0cc"], [.6, "#c0e7cc"], [1, "#245251"]]), "#dfd08f", 1.5);
    path([[-14, -25], [14, -25], [10, -31], [-10, -31]], "#dab777", "#fff0ba", 1);
    line(-7, -7, 7, -7, "rgba(231,251,208,.73)", 1);
    line(-5, 3, -7, 13, "#624632", 2); line(5, 3, 7, 13, "#624632", 2);
    ctx.restore();
  }

  // CARPET FIBRES — a woollen landscape rendered as hills, loops and moving strands.
  function drawCarpetWorld(time) {
    rect(0, 0, WIDTH, HEIGHT, gradient(0, 0, 0, HEIGHT, [[0, "#291e26"], [.23, "#50313b"], [.56, "#7a3e42"], [.83, "#48312d"], [1, "#201f1c"]]));
    const sky = radial(810, 310, 20, 820, [[0, "rgba(220,140,100,.3)"], [.45, "rgba(138,70,73,.18)"], [1, "rgba(29,26,29,0)"]]); rect(0, 0, WIDTH, 620, sky);
    // distant tuft ridges
    drawFiberHill(-60, 433, 470, 206, "#74504c", time, .62);
    drawFiberHill(220, 464, 470, 253, "#9b5b50", time, .72);
    drawFiberHill(760, 406, 438, 235, "#80504d", time, .53);
    drawFiberHill(1140, 462, 500, 265, "#a66152", time, .71);
    // The carpet's woven ground; the crosshatch deepens toward the viewer.
    path([[0, 526], [1600, 523], [1600, 900], [0, 900]], gradient(0, 520, 0, 900, [[0, "#77504a"], [.32, "#5e3e3e"], [.7, "#392e2e"], [1, "#191e1c"]]));
    for (let row = 0; row < 30; row += 1) {
      const y = 538 + row * row * .43;
      const opacity = .08 + row * .005;
      line(0, y, WIDTH, y + Math.sin(row) * 2, `rgba(244,183,132,${opacity})`, 1 + row * .035);
    }
    for (let col = 0; col < 51; col += 1) {
      const x = col * 34 - 20;
      line(x, 523, x + Math.sin(col * 1.1) * 10, 900, col % 3 ? "rgba(219,142,117,.1)" : "rgba(38,31,32,.22)", 3 + (col % 4));
      if (col % 2 === 0) {
        ctx.beginPath(); ctx.moveTo(x, 585); ctx.bezierCurveTo(x - 8, 620, x + 13, 677, x + Math.sin(time + col) * 16, 740 + (col % 5) * 18); ctx.strokeStyle = "rgba(240,190,146,.14)"; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    // Hundreds of long, individually lit wool fibres create the macro-scale canopy.
    const fiberCount = state.viewport.lowQuality ? 43 : 53;
    for (let i = 0; i < fiberCount; i += 1) {
      const x = -27 + i * 1654 / (fiberCount - 1);
      const baseY = 687 + Math.sin(i * 1.7) * 47 + (i % 4) * 13;
      const height = 155 + ((i * 23) % 170);
      const sway = Math.sin(time * .65 + i * .72) * (7 + (i % 4) * 2);
      const width = 9 + (i % 5) * 3;
      ctx.beginPath(); ctx.moveTo(x - width, baseY + 8);
      ctx.bezierCurveTo(x - width * 1.3 + sway, baseY - height * .34, x + sway * 1.4, baseY - height * .86, x + sway, baseY - height);
      ctx.bezierCurveTo(x + width * .7 + sway, baseY - height * .61, x + width * 1.5, baseY - height * .23, x + width, baseY + 8);
      ctx.closePath(); ctx.fillStyle = gradient(x - width, baseY - height, x + width, baseY, [[0, CARPET_FIBER_PALETTE[i % CARPET_FIBER_PALETTE.length]], [.36, "#e4b188"], [.57, CARPET_FIBER_PALETTE[(i + 1) % CARPET_FIBER_PALETTE.length]], [1, "#412e32"]]); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + sway * .55, baseY - height + 7); ctx.bezierCurveTo(x + sway * .5 - 1, baseY - height * .53, x + 5, baseY - height * .16, x + 1, baseY - 10); ctx.strokeStyle = "rgba(255,223,183,.28)"; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // Tuft-sized flowers and shining dew on the foreground plane.
    for (let i = 0; i < 19; i += 1) {
      const x = 74 + ((i * 281) % 1460), y = 582 + (i % 6) * 48;
      const size = 2 + (i % 3) * 1.2;
      for (let petal = 0; petal < 5; petal += 1) {
        const a = petal * Math.PI * 2 / 5 + time * .1;
        circle(x + Math.cos(a) * size * 2, y + Math.sin(a) * size * 1.5, size, i % 2 ? "rgba(231,179,130,.55)" : "rgba(179,195,145,.56)");
      }
      circle(x, y, size * .72, "#e6cd8b");
    }
    for (let i = 0; i < 15; i += 1) {
      const x = 150 + i * 97, y = 555 + Math.sin(time * .4 + i * 1.2) * 60;
      circle(x, y, 4 + (i % 3), radial(x, y, 0, 8, [[0, "rgba(246,239,199,.8)"], [.4, "rgba(184,215,182,.51)"], [1, "rgba(184,215,182,0)"]]));
    }
    // The pocket watch lies half-buried in the fibres, a brass moon on the horizon.
    drawBuriedWatch(800, 453, time);
    drawMoth(1270 + Math.sin(time * .5) * 18, 365 + Math.cos(time * .6) * 22, 1.2, time, "#d7bd92");
    if (!state.discovered.has(2)) drawCarpetCollectible(1181, 463, time);
    drawFiberSeeds(time);
  }

  function drawFiberHill(x, y, width, height, color, time, alpha) {
    const fill = gradient(x, y - height, x + width, y + height * .4, [[0, color], [.5, "#69434a"], [1, "#302c2c"]]);
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.beginPath(); ctx.moveTo(x, 900);
    ctx.bezierCurveTo(x + width * .14, y + height * .16, x + width * .18, y - height * .9, x + width * .4, y - height * .4);
    ctx.bezierCurveTo(x + width * .58, y + height * .12, x + width * .7, y - height * .74, x + width, y + height * .12);
    ctx.lineTo(x + width, 900); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    for (let j = 0; j < 14; j += 1) {
      const fx = x + j * width / 13;
      const sway = Math.sin(time * .4 + j) * 5;
      ctx.beginPath(); ctx.moveTo(fx, 900); ctx.quadraticCurveTo(fx + sway, y + Math.sin(j * 1.4) * height * .35, fx + sway * 1.4, y - height * (.18 + (j % 4) * .13));
      ctx.strokeStyle = `rgba(224,170,132,${.13 + (j % 3) * .04})`; ctx.lineWidth = 3 + (j % 4) * 2; ctx.stroke();
    }
    ctx.restore();
  }

  function drawBuriedWatch(x, y, time) {
    glow(x, y, 232, "rgba(231,186,110,ALPHA)", .35);
    ctx.save(); ctx.shadowColor = "rgba(11,14,13,.58)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 17;
    circle(x, y, 165, gradient(x - 160, y - 160, x + 150, y + 160, [[0, "#e0bf7c"], [.16, "#5b513f"], [.42, "#cfa462"], [.68, "#543f30"], [.88, "#e0c37c"], [1, "#423b31"]]), "#f1d794", 8);
    ctx.restore();
    circle(x, y, 139, gradient(x, y - 130, x, y + 130, [[0, "#d7c393"], [.43, "#a89061"], [1, "#463d30"]]), "#694f34", 4);
    circle(x, y, 126, radial(x - 40, y - 52, 3, 175, [[0, "#f2e6bd"], [.45, "#b7a87a"], [1, "#74644b"]]), "rgba(245,218,159,.8)", 2);
    for (let i = 0; i < 60; i += 1) {
      const a = i * Math.PI * 2 / 60;
      const inner = i % 5 === 0 ? 112 : 118;
      line(x + Math.cos(a) * inner, y + Math.sin(a) * inner, x + Math.cos(a) * 123, y + Math.sin(a) * 123, i % 5 === 0 ? "#514333" : "rgba(69,56,37,.6)", i % 5 === 0 ? 2 : 1);
    }
    for (let i = 0; i < 12; i += 1) {
      const a = i * Math.PI / 6 - Math.PI / 2;
      label(String((i + 12) % 12 || 12), x + Math.cos(a) * 96, y + Math.sin(a) * 96 + 4, "600 13px Georgia, serif", "#514631", "center");
    }
    const hand = time * .06;
    line(x, y, x + Math.sin(hand) * 82, y - Math.cos(hand) * 82, "#483a2d", 3);
    line(x, y, x + Math.sin(hand * .08) * 54, y - Math.cos(hand * .08) * 54, "#372d24", 5);
    circle(x, y, 10, gradient(x - 9, y - 9, x + 9, y + 9, [[0, "#f1d99a"], [.4, "#9b7545"], [1, "#463728"]]), "#e7c782", 2);
    // Open glass highlight and pendant.
    ctx.save(); ctx.globalAlpha *= .25; ctx.beginPath(); ctx.arc(x, y, 120, -2.75, -.55); ctx.strokeStyle = "#fff2cc"; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    ellipse(x, y - 174, 54, 22, "#927344", "#dbc184", 4);
    circle(x, y - 174, 14, "#d9bd7a", "#6f5535", 3);
  }

  function drawCarpetCollectible(x, y, time) {
    const bob = Math.sin(time * 1.7) * 5;
    glow(x, y - 24 + bob, 45, "rgba(180,228,190,ALPHA)", .36);
    ctx.save(); ctx.translate(x, y + bob);
    ellipse(0, 5, 16, 7, "rgba(31,27,28,.5)");
    circle(0, -8, 12, radial(-4, -13, 0, 22, [[0, "#f7edc4"], [.28, "#d4dfaa"], [.61, "#74b5a4"], [1, "#365357"]]), "rgba(222,243,204,.85)", 1.5);
    circle(-3, -12, 3, "rgba(255,255,233,.9)");
    for (let i = 0; i < 7; i += 1) {
      const a = i * Math.PI / 3.5 + time * .2;
      line(Math.cos(a) * 14, Math.sin(a) * 10 - 8, Math.cos(a) * 25, Math.sin(a) * 16 - 7, "rgba(199,227,176,.55)", 1.4);
    }
    ctx.restore();
  }

  function drawMoth(x, y, scale, time, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    const flap = Math.sin(time * 8) * .26;
    ctx.globalAlpha *= .86;
    ctx.beginPath(); ctx.ellipse(-9, -3, 11, 17, -.48 + flap, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -3, 11, 17, .48 - flap, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-7, 9, 6, 10, -.7 + flap, 0, Math.PI * 2); ctx.fillStyle = "rgba(236,208,162,.65)"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, 9, 6, 10, .7 - flap, 0, Math.PI * 2); ctx.fillStyle = "rgba(236,208,162,.65)"; ctx.fill();
    line(0, -8, 0, 17, "#282e2a", 2);
    line(-1, -7, -7, -16, "rgba(244,229,194,.73)", 1); line(1, -7, 7, -16, "rgba(244,229,194,.73)", 1);
    ctx.restore();
  }

  function drawFiberSeeds(time) {
    const seedCount = state.viewport.lowQuality ? 5 : 9;
    for (let i = 0; i < seedCount; i += 1) {
      const x = (i * WIDTH / seedCount + time * (8 + i % 3) + 200) % WIDTH;
      const y = 250 + (i * 89) % 350 + Math.sin(time * .7 + i) * 12;
      ctx.save(); ctx.translate(x, y); ctx.rotate(time * .12 + i);
      ellipse(0, 0, 7 + i % 4, 2.5, i % 2 ? "rgba(225,192,142,.5)" : "rgba(190,216,175,.56)");
      ctx.restore();
    }
  }

  // POCKET WATCH — a turning, inhabited machine with a luminous jeweled passage.
  function drawWatchWorld(time) {
    rect(0, 0, WIDTH, HEIGHT, radial(806, 449, 95, 920, [[0, "#78806d"], [.24, "#37453f"], [.55, "#1d302e"], [.82, "#152220"], [1, "#101817"]]));
    // Outer watch case with a suspension bow.
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
    circle(800, 455, 487, gradient(344, 70, 1238, 862, [[0, "#ecd392"], [.12, "#6f5936"], [.28, "#ddbc79"], [.4, "#423b2f"], [.62, "#bd9b5b"], [.8, "#514431"], [1, "#d5b26c"]]), "#f1d89a", 9);
    ctx.restore();
    circle(800, 455, 459, "#172521", "#8d7649", 5);
    circle(800, 455, 442, gradient(345, 24, 1250, 875, [[0, "#756447"], [.24, "#bd9c60"], [.42, "#38453c"], [.64, "#243b36"], [.88, "#ae8c53"], [1, "#43382b"]]), "#e2c27d", 7);
    // engraved ring and minute track
    for (let i = 0; i < 120; i += 1) {
      const angle = i * Math.PI * 2 / 120;
      const r1 = i % 5 === 0 ? 415 : 423;
      line(800 + Math.cos(angle) * r1, 455 + Math.sin(angle) * r1, 800 + Math.cos(angle) * 434, 455 + Math.sin(angle) * 434, i % 5 === 0 ? "rgba(245,218,160,.72)" : "rgba(32,40,34,.77)", i % 5 === 0 ? 2 : 1);
    }
    // Mechanism bridges and under-plate.
    circle(800, 455, 354, gradient(505, 174, 1105, 766, [[0, "#b79a60"], [.3, "#4c5748"], [.55, "#a58b53"], [.8, "#34443b"], [1, "#735a37"]]), "#d2b06e", 4);
    ctx.save(); ctx.globalAlpha *= .75;
    path([[491, 317], [651, 247], [799, 345], [759, 391], [614, 327], [524, 385]], gradient(500, 250, 800, 390, [[0, "#e0bd72"], [.5, "#715939"], [1, "#d3ac65"]]), "#f0d28b", 2);
    path([[1096, 287], [1180, 339], [1026, 515], [965, 483], [1017, 398]], gradient(1020, 280, 1180, 500, [[0, "#e3c47d"], [.4, "#685639"], [1, "#b49455"]]), "#dec07b", 2);
    path([[487, 616], [646, 529], [748, 589], [685, 704], [552, 708]], gradient(480, 560, 730, 710, [[0, "#d2b270"], [.45, "#66543a"], [1, "#c7a566"]]), "#e4c884", 2);
    ctx.restore();
    // Connecting gear train. The individual wheels rotate at distinct mechanical speeds.
    drawGear(580, 438, 164, 34, time * .18, "#bf9952", "#f2d792", 34);
    drawGear(1024, 383, 122, 28, -time * .23, "#d3ad61", "#f3d995", 23);
    drawGear(934, 643, 95, 24, time * .31, "#a77e43", "#e7c57d", 18);
    drawGear(479, 670, 75, 21, -time * .28, "#cbad68", "#ead092", 15);
    drawGear(1119, 618, 70, 20, time * .36, "#9f824d", "#dac17d", 15);
    drawGear(807, 285, 86, 24, -time * .29, "#cfab61", "#f1d491", 16);
    // Fine spokes, screws, screwslots and tiny stencilled markings.
    for (const [gx, gy, radius, speed] of WATCH_GEAR_DETAILS) {
      const rotation = time * speed;
      for (let i = 0; i < 8; i += 1) {
        const a = rotation + i * Math.PI / 4;
        line(gx + Math.cos(a) * (radius * .36), gy + Math.sin(a) * (radius * .36), gx + Math.cos(a) * radius, gy + Math.sin(a) * radius, "rgba(68,54,33,.6)", 2);
        circle(gx + Math.cos(a) * radius * .92, gy + Math.sin(a) * radius * .92, 3, "#e3c27b", "#54432f", 1);
      }
    }
    drawEscapement(800, 455, time);
    drawWatchCity(time);
    drawWatchResidents(time);
    if (!state.discovered.has(3)) drawWatchCollectible(1190, 651, time);
    // Glass reflections crawl almost imperceptibly across the polished rim.
    ctx.save(); ctx.globalAlpha *= .11;
    const reflectionDrift = time * .024;
    ctx.beginPath(); ctx.arc(800, 455, 429, -2.7 + reflectionDrift, -1.2 + reflectionDrift); ctx.strokeStyle = "#fff1ce"; ctx.lineWidth = 22; ctx.stroke();
    ctx.beginPath(); ctx.arc(800, 455, 457, .2 - reflectionDrift * .65, 1.05 - reflectionDrift * .65); ctx.strokeStyle = "#d7f0df"; ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
  }

  function drawGear(x, y, radius, teeth, rotation, fill, edge, hole) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
    ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = state.viewport.lowQuality ? 5 : 10; ctx.shadowOffsetY = 5;
    const root = radius * .84, outer = radius, step = (Math.PI * 2) / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i += 1) {
      const a = i * step;
      const points = [[a, root], [a + step * .17, root], [a + step * .22, outer], [a + step * .72, outer], [a + step * .79, root], [a + step, root]];
      points.forEach(([angle, r], pointIndex) => {
        const px = Math.cos(angle) * r, py = Math.sin(angle) * r;
        if (i === 0 && pointIndex === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
    }
    ctx.closePath(); ctx.fillStyle = gradient(-radius, -radius, radius, radius, [[0, "#f2d895"], [.2, fill], [.55, "#594b35"], [.72, edge], [1, "#483b2a"]]); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    circle(0, 0, radius * .67, gradient(-radius, -radius, radius, radius, [[0, "#d2b575"], [.4, "#45554a"], [1, "#9e7f47"]]), "rgba(245,214,151,.7)", 2);
    circle(0, 0, hole * 1.22, "#1b2a28", "#e0c783", 4);
    circle(0, 0, hole * .65, "#b08b4e", "#3d3326", 2);
    for (let i = 0; i < 8; i += 1) {
      const a = i * Math.PI / 4;
      line(Math.cos(a) * hole * 1.3, Math.sin(a) * hole * 1.3, Math.cos(a) * radius * .62, Math.sin(a) * radius * .62, "rgba(69,54,32,.7)", Math.max(1, radius * .013));
      circle(Math.cos(a) * radius * .77, Math.sin(a) * radius * .77, Math.max(2, radius * .026), "#e6c479", "#685337", 1);
    }
    circle(0, 0, Math.max(5, radius * .1), "#d7b46d", "#493a2b", 2);
    ctx.restore();
  }

  function drawEscapement(x, y, time) {
    glow(x, y, 224, "rgba(116,202,197,ALPHA)", .16);
    // A jewel at the centre: the scale anchor into a world of glass.
    circle(x, y, 96, gradient(x - 100, y - 95, x + 95, y + 95, [[0, "#e3c788"], [.14, "#476e68"], [.45, "#2a4544"], [.72, "#c9a35b"], [1, "#352e28"]]), "#e4cb8a", 6);
    circle(x, y, 81, gradient(x - 70, y - 78, x + 82, y + 76, [[0, "#d5f2d8"], [.22, "#61b4ae"], [.54, "#1c3f41"], [.81, "#699c87"], [1, "#d2b26f"]]), "rgba(213,244,220,.83)", 3);
    circle(x, y, 61, radial(x - 20, y - 26, 2, 87, [[0, "#f4f1cd"], [.16, "#93e0d6"], [.45, "#54a4a8"], [.75, "#334f4f"], [1, "#151f21"]]), "rgba(180,238,225,.76)", 2);
    ctx.save(); ctx.globalAlpha *= .72;
    for (let i = 0; i < 12; i += 1) {
      const a = i * Math.PI / 6 + time * .18;
      const r = 70 + Math.sin(time + i) * 5;
      circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 3 + (i % 2), i % 3 ? "#e5c578" : "#b3e9d9", "#36372c", 1);
    }
    ctx.restore();
    line(x - 15, y + 13, x + 18, y - 12, "rgba(255,255,228,.62)", 2);
    circle(x - 20, y - 19, 9, "rgba(231,255,238,.27)");
    // A pendulum swings under the jewel.
    const swing = Math.sin(time * 1.3) * .35;
    ctx.save(); ctx.translate(x, y + 77); ctx.rotate(swing);
    line(0, 0, 0, 112, "#d2b473", 3);
    ellipse(0, 122, 28, 16, gradient(-25, 106, 25, 138, [[0, "#e5cc8b"], [.45, "#7a6240"], [1, "#d5ae68"]]), "#e6cb86", 2);
    circle(0, 122, 5, "#35433c");
    ctx.restore();
  }

  function drawWatchCity(time) {
    // Miniature brass workshops and bridges sit between the plates.
    const towers = [
      [687, 333, 34, 92], [719, 316, 27, 109], [874, 326, 36, 94], [911, 340, 25, 82],
      [693, 565, 31, 73], [727, 578, 23, 66], [883, 561, 31, 79], [914, 565, 23, 69],
    ];
    towers.forEach(([x, y, w, h], i) => {
      rect(x, y, w, h, gradient(x, y, x + w, y, [[0, "#7b643e"], [.3, "#e0c27c"], [.65, "#79613d"], [1, "#362f26"]]), "rgba(232,205,143,.53)", 1);
      path([[x - 4, y], [x + w / 2, y - 16 - (i % 3) * 5], [x + w + 4, y]], "#b38d4e", "#e1c47c", 1);
      for (let row = 0; row < 3; row += 1) {
        rect(x + 8, y + 15 + row * 21, 6, 10, `rgba(248,212,135,${.45 + .12 * Math.sin(time * 1.6 + i + row)})`);
        rect(x + w - 14, y + 15 + row * 21, 6, 10, "rgba(46,67,57,.65)");
      }
      line(x + 5, y + h, x + w - 5, y + h, "#e1bf76", 2);
    });
    path([[656, 409], [951, 409], [938, 423], [669, 423]], "#d3ad66", "#f0d18c", 1);
    path([[652, 551], [954, 548], [934, 564], [669, 567]], "#c29b57", "#e3c77f", 1);
    // A tiny clock-face amphitheatre.
    ctx.save(); ctx.globalAlpha *= .36;
    for (let i = 0; i < 4; i += 1) ellipse(800, 449, 190 + i * 16, 81 + i * 9, null, "#c9a968", 2);
    ctx.restore();
  }

  function drawWatchResidents(time) {
    for (let i = 0; i < 12; i += 1) {
      const angle = time * (.07 + (i % 3) * .025) + i * Math.PI * 2 / 12;
      const radius = 205 + (i % 4) * 23;
      const x = 800 + Math.cos(angle) * radius;
      const y = 455 + Math.sin(angle) * radius * .51;
      const scale = .56 + (i % 4) * .12;
      ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
      ellipse(0, 11, 6, 2.5, "rgba(7,13,12,.4)");
      path([[-4, -5], [4, -5], [5, 7], [-5, 7]], i % 2 ? "#b78c4c" : "#7dc1ad", "#edd18f", .8);
      circle(0, -9, 3, "#e0c581");
      line(-4, -2, -8, 3, "#b5a06a", 1); line(4, -2, 8, 3, "#b5a06a", 1);
      line(-2, 7, -4, 14, "#d4b773", 1.4); line(2, 7, 4, 14, "#d4b773", 1.4);
      ctx.restore();
    }
    for (let i = 0; i < 9; i += 1) {
      const a = i * Math.PI * 2 / 9 + time * .09;
      const x = 800 + Math.cos(a) * 354, y = 455 + Math.sin(a) * 354;
      circle(x, y, 7, "#d8b976", "#534331", 2);
      line(x - 4, y, x + 4, y, "#413528", 1);
      line(x, y - 4, x, y + 4, "#413528", 1);
    }
  }

  function drawWatchCollectible(x, y, time) {
    const bob = Math.sin(time * 1.3) * 3;
    glow(x, y - 20 + bob, 48, "rgba(242,198,114,ALPHA)", .33);
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(time * .5) * .12);
    drawGear(0, 0, 22, 14, time * .35, "#d6b56f", "#f4d991", 6);
    circle(0, 0, 4, "#96d6c1", "#f3e5af", 1.5);
    ctx.restore();
  }

  // CRYSTAL ORNAMENT — translucent sphere, refracted light, faceted valleys and motes.
  function drawCrystalWorld(time) {
    rect(0, 0, WIDTH, HEIGHT, radial(800, 416, 40, 950, [[0, "#577b85"], [.28, "#28434c"], [.62, "#172a35"], [.9, "#111c26"], [1, "#10161d"]]));
    // aurora bands and refracted shafts
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const beamCount = state.viewport.lowQuality ? 5 : 8;
    for (let i = 0; i < beamCount; i += 1) {
      const x = 170 + i * (1260 / Math.max(1, beamCount - 1)) + Math.sin(time * .16 + i * 1.7) * 18;
      ctx.beginPath(); ctx.moveTo(x - 42, 0); ctx.lineTo(x + 38, 0); ctx.lineTo(x + 280 + Math.sin(time * .22 + i) * 22, 810); ctx.lineTo(x + 28, 810); ctx.closePath();
      ctx.fillStyle = `rgba(${i % 2 ? "111,206,217" : "170,151,232"},${.026 + .009 * Math.sin(time * .72 + i)})`; ctx.fill();
    }
    ctx.restore();
    // The glass bauble's enormous interior rim.
    ctx.save(); ctx.shadowColor = "rgba(105,197,217,.23)"; ctx.shadowBlur = state.viewport.lowQuality ? 20 : 42;
    circle(800, 456, 474, radial(637, 246, 4, 650, [[0, "rgba(205,245,242,.14)"], [.48, "rgba(55,111,139,.045)"], [.83, "rgba(108,178,199,.17)"], [1, "rgba(25,40,55,.05)"]]), "rgba(186,239,237,.57)", 4);
    ctx.restore();
    circle(800, 456, 450, null, "rgba(116,202,218,.28)", 1.5);
    ctx.save(); ctx.globalAlpha *= .28; ctx.beginPath(); ctx.ellipse(800, 456, 456, 103, -.2, -3.1, -.15); ctx.strokeStyle = "#d8f8ed"; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    // Glacial valley, cut into luminous crystalline facets.
    path([[0, 520], [153, 385], [293, 466], [461, 314], [620, 475], [800, 350], [970, 503], [1120, 319], [1292, 475], [1450, 363], [1600, 491], [1600, 900], [0, 900]], gradient(0, 315, 0, 900, [[0, "#577983"], [.27, "#41626d"], [.55, "#2a4554"], [1, "#192832"]]));
    path([[0, 613], [199, 477], [329, 557], [498, 421], [690, 606], [848, 435], [1012, 601], [1197, 432], [1401, 596], [1600, 470], [1600, 900], [0, 900]], gradient(0, 440, 0, 900, [[0, "#273f4c"], [.4, "#243e4a"], [.7, "#1c313b"], [1, "#121e26"]]));
    // Facet faces on distant ridges.
    for (let i = 0; i < 15; i += 1) {
      const x = -40 + i * 118, tipY = 250 + (i * 71) % 190, width = 80 + (i % 4) * 28, endY = 520 + (i % 3) * 32;
      path([[x, endY], [x + width * .45, tipY], [x + width, endY], [x + width * .62, endY + 90], [x + width * .16, endY + 70]], i % 3 === 0 ? "rgba(130,198,211,.43)" : i % 3 === 1 ? "rgba(144,133,195,.37)" : "rgba(96,160,178,.36)", "rgba(218,248,239,.23)", 1);
      path([[x + width * .45, tipY], [x + width * .56, endY + 78], [x + width * .16, endY + 70]], "rgba(225,246,231,.16)");
    }
    // Near crystal spires frame the spherical environment.
    drawCrystal(122, 655, 205, 460, "#76c6cd", "#b7f0df", Math.sin(time * .16) * .009, .72);
    drawCrystal(341, 741, 142, 321, "#8a92c9", "#e2d7f1", Math.sin(time * .16 + 1.1) * .008, .68);
    drawCrystal(1278, 699, 240, 500, "#61adbd", "#c6eee0", Math.sin(time * .16 + 2.2) * .01, .8);
    drawCrystal(1060, 748, 156, 331, "#9c8cc7", "#e0cfec", Math.sin(time * .16 + 3) * .009, .7);
    drawCrystal(800, 617, 178, 350, "#67c0c7", "#d2f0dd", Math.sin(time * .16 + 4.2) * .009, .82);
    drawCrystal(636, 701, 106, 232, "#c18ec6", "#e9d5eb", Math.sin(time * .16 + 5.1) * .008, .64);
    // Low ribbons of reflected light.
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.moveTo(0, 733 + i * 23); ctx.bezierCurveTo(341, 676 + i * 24, 1001, 778 + i * 18, 1600, 693 + i * 29); ctx.strokeStyle = `rgba(134,219,222,${.13 - i * .015})`; ctx.lineWidth = 2; ctx.stroke();
    }
    drawCrystalMoths(time);
    drawPigmentSeed(800, 454, time);
    if (!state.discovered.has(4)) drawCrystalCollectible(1190, 615, time);
  }

  function drawCrystal(x, baseY, width, height, color, highlight, rotation, alpha) {
    ctx.save(); ctx.translate(x, baseY); ctx.rotate(rotation); ctx.globalAlpha *= alpha;
    const half = width / 2, tipY = -height, shoulder = -height * .66;
    ctx.shadowColor = color; ctx.shadowBlur = state.viewport.lowQuality ? 12 : 22;
    path([[-half, 0], [-half * .83, shoulder], [-half * .27, tipY + 22], [0, tipY], [half * .32, tipY + 10], [half * .77, shoulder], [half, 0]], gradient(-half, tipY, half, 0, [[0, color], [.33, highlight], [.55, color], [1, "#213644"]]), "rgba(229,249,238,.55)", 1.6);
    ctx.shadowBlur = 0;
    path([[0, tipY], [-half * .27, tipY + 22], [-half * .1, -height * .29], [0, 0]], "rgba(234,255,244,.3)", "rgba(235,255,244,.3)", .7);
    path([[0, tipY], [half * .32, tipY + 10], [half * .34, -height * .33], [0, 0]], "rgba(41,95,116,.34)");
    path([[-half * .83, shoulder], [-half * .27, tipY + 22], [-half * .1, -height * .29], [-half, 0]], "rgba(87,150,166,.27)");
    path([[half * .32, tipY + 10], [half * .77, shoulder], [half, 0], [half * .34, -height * .33]], "rgba(196,228,221,.19)");
    line(0, tipY + 3, -half * .1, -height * .29, `rgba(246,255,240,${.58 * alpha})`, 1.5);
    line(half * .32, tipY + 10, half * .34, -height * .33, `rgba(241,251,239,${.34 * alpha})`, 1);
    ctx.restore();
  }

  function drawPigmentSeed(x, y, time) {
    glow(x, y, 193, "rgba(128,228,238,ALPHA)", .29);
    // The central inclusion is a faceted blue grain, not a generic portal.
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * .08);
    path([[0, -72], [47, -43], [72, 6], [36, 62], [-28, 68], [-69, 22], [-56, -35]], gradient(-64, -70, 68, 70, [[0, "#d8f4e1"], [.2, "#73c9d3"], [.5, "#398b9f"], [.76, "#9a78bb"], [1, "#c5f1e5"]]), "#d0fff1", 2);
    path([[0, -72], [13, 2], [-28, 68], [-69, 22], [-56, -35]], "rgba(209,250,235,.26)");
    path([[0, -72], [47, -43], [72, 6], [13, 2]], "rgba(231,248,219,.38)");
    path([[13, 2], [72, 6], [36, 62], [-28, 68]], "rgba(34,107,134,.3)");
    circle(-22, -26, 8, "rgba(255,255,231,.7)");
    ctx.restore();
    for (let i = 0; i < 5; i += 1) {
      const a = time * .17 + i * Math.PI * 2 / 5;
      circle(x + Math.cos(a) * (104 + 8 * Math.sin(time + i)), y + Math.sin(a) * 57, 3 + (i % 2), "#b4f2df", "rgba(243,255,231,.65)", 1);
    }
  }

  function drawCrystalMoths(time) {
    CRYSTAL_MOTHS.forEach(([x, y, s, phase], i) => {
      const px = x + Math.sin(time * .58 + phase) * 34;
      const py = y + Math.cos(time * .83 + phase) * 21;
      drawMoth(px, py, s, time + i, i % 2 ? "rgba(173,224,232,.83)" : "rgba(216,197,239,.83)");
      glow(px, py, 31, "rgba(162,228,238,ALPHA)", .15);
    });
  }

  function drawCrystalCollectible(x, y, time) {
    const angle = time * .4;
    const bob = Math.sin(time * 1.1) * 5;
    glow(x, y - 24 + bob, 45, "rgba(218,185,251,ALPHA)", .34);
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(angle);
    path([[0, -23], [8, -8], [22, 0], [7, 7], [0, 22], [-8, 7], [-22, 0], [-7, -8]], gradient(-22, -20, 22, 20, [[0, "#f5f0ff"], [.36, "#bedcf4"], [.7, "#a57fc4"], [1, "#7ebdc9"]]), "#f2ffff", 1.5);
    path([[0, -23], [0, 0], [-22, 0]], "rgba(255,255,255,.38)");
    path([[0, -23], [22, 0], [0, 0]], "rgba(141,206,232,.43)");
    line(-27, 0, 27, 0, "rgba(223,248,246,.3)", 1);
    ctx.restore();
  }

  // PIGMENT GRAIN — a bounded abstract cosmos with a readable upward chain of scales.
  function drawPigmentWorld(time) {
    rect(0, 0, WIDTH, HEIGHT, radial(813, 449, 13, 938, [[0, "#233c54"], [.25, "#19263e"], [.52, "#15182e"], [.8, "#0b111e"], [1, "#080d15"]]));
    // Nebulae, suspended pigment granules and the long threads between them.
    ctx.save(); ctx.globalCompositeOperation = "screen";
    ellipse(738, 468, 414, 283, radial(728, 448, 0, 490, [[0, "rgba(83,107,199,.24)"], [.38, "rgba(110,50,152,.16)"], [1, "rgba(39,45,98,0)"]]), null, 1, -.19);
    ellipse(1050, 322, 238, 159, radial(1050, 322, 0, 260, [[0, "rgba(61,205,205,.17)"], [.5, "rgba(52,117,177,.1)"], [1, "rgba(37,63,122,0)"]]), null, 1, .36);
    ctx.restore();
    for (let i = 0; i < 19; i += 1) {
      const x = -120 + i * 103;
      const y = 304 + Math.sin(i * 1.35 + time * .2) * 139;
      const rx = 66 + (i % 5) * 21, ry = 32 + (i % 4) * 13;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, Math.sin(i) * .5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${i % 2 ? "119,192,231" : "180,120,216"},${.08 + (i % 3) * .025})`; ctx.lineWidth = 1 + (i % 3) * .5; ctx.stroke();
    }
    // The inner surface of a grain opens onto a large, living cellular sky.
    const cellCount = state.viewport.lowQuality ? 10 : 14;
    for (let i = 0; i < cellCount; i += 1) {
      const angle = i * Math.PI * 2 / cellCount + time * .018;
      const x = 800 + Math.cos(angle) * (270 + (i % 3) * 60);
      const y = 466 + Math.sin(angle) * (138 + (i % 4) * 29);
      drawCell(x, y, 21 + (i % 4) * 8, time * .55 + i, i % 3);
    }
    for (let i = 0; i < 12; i += 1) {
      const angle = i * Math.PI * 2 / 12 + time * .12;
      const x1 = 800 + Math.cos(angle) * 83, y1 = 469 + Math.sin(angle) * 54;
      const x2 = 800 + Math.cos(angle + .48) * (275 + (i % 3) * 49), y2 = 469 + Math.sin(angle + .48) * (169 + (i % 4) * 22);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + Math.sin(angle) * 68, y1 - 58, x2 - Math.cos(angle) * 80, y2 + 28, x2, y2); ctx.strokeStyle = i % 2 ? "rgba(87,209,220,.34)" : "rgba(197,126,235,.33)"; ctx.lineWidth = 1.2; ctx.stroke();
      circle(x2, y2, 3 + i % 3, i % 2 ? "#a2eeec" : "#d6a3ed");
    }
    drawPigmentSeed(800, 468, time);
    drawCellsDrifting(time);
    if (!state.discovered.has(5)) drawPigmentCollectible(1190, 710, time);
    drawGrainFragments(time);
    if (!state.lookUp) {
      // A distant aperture hints at a route back to the room.
      ctx.save(); ctx.globalAlpha *= .2 + .05 * Math.sin(time * .8);
      ctx.strokeStyle = "#9ef1e9"; ctx.lineWidth = 1.2; ctx.setLineDash([4, 9]);
      ctx.beginPath(); ctx.ellipse(819, 141, 141, 46, -.04, Math.PI, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      line(819, 95, 819, 67, "rgba(152,235,230,.6)", 1);
      ctx.restore();
    }
  }

  function drawCell(x, y, radius, phase, type = 0) {
    const bob = Math.sin(phase * 1.7) * 3;
    const colors = type === 0 ? ["#9ae5dc", "#356fa1", "#1b3552"] : type === 1 ? ["#d9a4ef", "#664888", "#282545"] : ["#f0c480", "#8f5671", "#31324f"];
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(phase * .7) * .12);
    ctx.shadowColor = colors[0]; ctx.shadowBlur = radius * (state.viewport.lowQuality ? .24 : .45);
    ellipse(0, 0, radius * (1 + .04 * Math.sin(phase * 2)), radius * .72, radial(-radius * .27, -radius * .34, 0, radius * 1.4, [[0, colors[0]], [.28, colors[1]], [.76, colors[2]], [1, "rgba(7,12,25,.3)"]]), `rgba(207,244,238,.52)`, 1.1);
    ctx.shadowBlur = 0;
    ellipse(-radius * .1, -radius * .05, radius * .4, radius * .29, "rgba(27,24,67,.62)", "rgba(205,163,237,.49)", 1);
    circle(radius * .08, -radius * .08, radius * .12, type === 1 ? "#efc5f1" : "#bef1e6");
    circle(-radius * .36, radius * .12, radius * .09, "rgba(250,220,196,.75)");
    for (let i = 0; i < 7; i += 1) {
      const a = i * Math.PI * 2 / 7 + phase * .4;
      const x1 = Math.cos(a) * radius * .77, y1 = Math.sin(a) * radius * .57;
      const x2 = Math.cos(a + .16) * radius * (1.08 + .1 * Math.sin(phase + i));
      const y2 = Math.sin(a + .16) * radius * (.8 + .08 * Math.cos(phase + i));
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x2, y2, x2 * 1.3, y2 * 1.3); ctx.strokeStyle = `rgba(166,223,227,${.3 + (i % 3) * .1})`; ctx.lineWidth = 1; ctx.stroke();
      circle(x2 * 1.3, y2 * 1.3, 1.8, colors[0]);
    }
    ctx.restore();
  }

  function drawCellsDrifting(time) {
    const count = state.viewport.lowQuality ? 5 : 8;
    for (let i = 0; i < count; i += 1) {
      const angle = time * (.12 + (i % 4) * .025) + i * Math.PI * 2 / count;
      const r = 322 + (i % 3) * 44;
      const x = 800 + Math.cos(angle) * r;
      const y = 466 + Math.sin(angle) * r * .51;
      drawCell(x, y, 12 + (i % 4) * 5, time + i * 4, i % 3);
    }
  }

  function drawPigmentCollectible(x, y, time) {
    const pulse = .78 + .22 * Math.sin(time * 2);
    glow(x, y, 49, `rgba(117,241,236,ALPHA)`, .39 * pulse);
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * .25);
    for (let i = 0; i < 8; i += 1) {
      const a = i * Math.PI / 4;
      line(Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 22, Math.sin(a) * 22, "#a6fff1", 1.4);
      circle(Math.cos(a) * 24, Math.sin(a) * 24, 2, "#e4fff2");
    }
    circle(0, 0, 8, radial(-2, -3, 0, 12, [[0, "#fbffff"], [.4, "#8bf6e8"], [1, "#3998c4"]]), "#ddffff", 1);
    ctx.restore();
  }

  function drawGrainFragments(time) {
    for (let i = 0; i < 26; i += 1) {
      const angle = i * 2.399 + time * .028;
      const radius = 80 + ((i * 53) % 590);
      const x = 800 + Math.cos(angle) * radius;
      const y = 460 + Math.sin(angle) * radius * .51;
      const size = 1 + (i % 4) * .6;
      circle(x, y, size, i % 3 ? "rgba(175,232,232,.65)" : "rgba(221,164,241,.66)");
      if (i % 5 === 0) {
        line(x - 7, y, x + 7, y, "rgba(165,235,234,.35)", .8);
        line(x, y - 7, x, y + 7, "rgba(165,235,234,.35)", .8);
      }
    }
  }

  function lookUpY(y, verticalScale) {
    return 450 + (y - 450) * verticalScale;
  }

  function drawUpwardStack(time) {
    const fit = Math.max(.01, state.viewport.fit || 1);
    const viewportWidth = state.viewport.width || WIDTH;
    const viewportHeight = state.viewport.height || HEIGHT;
    const visibleWidth = Math.max(1, viewportWidth / fit);
    const visibleHeight = viewportHeight / fit;
    const shortScreen = viewportHeight < 650;
    const shortPortrait = viewportWidth < 600 && shortScreen && viewportWidth < viewportHeight;
    const compact = visibleWidth < 980 || shortScreen;
    const horizontalScale = clamp((visibleWidth - 48) / 700, .44, 1);
    const compactVerticalScale = Math.min(.62, clamp((visibleHeight - 80) / 620, .42, 1));
    const verticalScale = shortPortrait ? .53 : compact ? compactVerticalScale : 1;
    const verticalOffset = shortPortrait ? 30 / fit : shortScreen ? 14 / fit : 0;
    const labelFonts = state.viewport.lookUpFonts;
    const centerX = WIDTH / 2 + clamp((visibleWidth - 620) * .18, 0, 163) + (shortPortrait ? 14 / fit : 0);
    const visibleLeft = (WIDTH - visibleWidth) / 2;
    const revealProgress = state.reduceMotion ? 1 : clamp(state.lookUpProgress, 0, 1);
    const bottomY = lookUpY(755, verticalScale);

    ctx.save();
    // A quiet, ink-dark stage separates the return path from the pigment sky.
    ctx.fillStyle = `rgba(4,9,18,${.27 + revealProgress * .04})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.translate(0, verticalOffset);
    const aperture = ctx.createRadialGradient(centerX, lookUpY(230, verticalScale), 10, centerX, lookUpY(405, verticalScale), 530 * verticalScale);
    aperture.addColorStop(0, "rgba(173,237,221,.12)");
    aperture.addColorStop(.4, "rgba(81,151,180,.08)");
    aperture.addColorStop(1, "rgba(37,48,97,0)");
    ctx.fillStyle = aperture;
    ctx.fillRect(centerX - 380 * horizontalScale, lookUpY(80, verticalScale), 760 * horizontalScale, lookUpY(870, verticalScale) - lookUpY(80, verticalScale));

    // Hairline perspective rails converge from the pigment grain toward the room.
    ctx.strokeStyle = `rgba(139,224,223,${.05 + revealProgress * .15})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(centerX - 318 * horizontalScale, lookUpY(compact ? 755 : 874, verticalScale));
    ctx.bezierCurveTo(centerX - 172 * horizontalScale, lookUpY(590, verticalScale), centerX - 155 * horizontalScale, lookUpY(314, verticalScale), centerX - 240 * horizontalScale, lookUpY(152, verticalScale));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX + 318 * horizontalScale, lookUpY(compact ? 755 : 874, verticalScale));
    ctx.bezierCurveTo(centerX + 172 * horizontalScale, lookUpY(590, verticalScale), centerX + 155 * horizontalScale, lookUpY(314, verticalScale), centerX + 240 * horizontalScale, lookUpY(152, verticalScale));
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha *= .08 + revealProgress * .13;
    ctx.setLineDash([4, 9]);
    ctx.beginPath();
    ctx.moveTo(centerX, lookUpY(compact ? 755 : 811, verticalScale));
    ctx.bezierCurveTo(centerX + 22 * horizontalScale, lookUpY(560, verticalScale), centerX - 18 * horizontalScale, lookUpY(356, verticalScale), centerX, lookUpY(140, verticalScale));
    ctx.strokeStyle = "rgba(185,246,234,.72)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // One small point of light climbs the same route, so the reveal has a cause.
    const lightY = lookUpY(755 - 534 * revealProgress, verticalScale);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha *= revealProgress;
    ctx.beginPath();
    ctx.moveTo(centerX, bottomY);
    ctx.lineTo(centerX, lightY);
    ctx.strokeStyle = "rgba(185,246,234,.48)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (revealProgress > 0 && revealProgress < 1 && !state.reduceMotion) {
      const lightX = centerX + Math.sin(time * 2.1) * 5 * horizontalScale;
      glow(lightX, lightY, 25 * horizontalScale, "rgba(138,243,232,ALPHA)", .22);
      circle(lightX, lightY, 2.4, "rgba(230,255,240,.92)");
      circle(lightX - 5 * horizontalScale, lightY + 12 * verticalScale, 1.2, "rgba(170,244,232,.7)");
    }
    ctx.restore();

    // Reveal from the pigment upward, one familiar object at a time.
    for (let index = 0; index < LOOK_UP_LAYERS.length; index += 1) {
      const node = LOOK_UP_LAYERS[index];
      const reveal = smoothstep((revealProgress - index * .13) / .33);
      if (reveal <= 0) continue;
      const nodeY = lookUpY(node.y, verticalScale);
      const pulse = state.reduceMotion ? 1 : 1 + .025 * Math.sin(time * 1.2 + index);
      ctx.save();
      ctx.globalAlpha *= reveal;
      ctx.translate(centerX, nodeY);
      ctx.scale(horizontalScale, verticalScale);
      ctx.scale(pulse, pulse);
      glow(0, 0, node.rx * 1.8, `rgba(${node.sceneIndex === 0 ? "244,206,135" : "116,229,224"},ALPHA)`, .13);
      ctx.beginPath();
      ctx.ellipse(0, 0, node.rx + 7, node.ry + 5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(224,245,223,${state.reduceMotion ? .48 : .38 + .16 * Math.sin(time + index)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, node.rx, node.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = radial(-node.rx * .2, -node.ry * .4, 1, node.rx * 1.5, [[0, "rgba(216,249,222,.25)"], [.5, "rgba(60,116,137,.53)"], [1, "rgba(12,21,34,.86)"]]);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, node.rx, node.ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = node.color;
      ctx.globalAlpha *= .73;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (node.kind === "study") drawStudyWindowInStack(node.rx, node.ry, time);
      else drawStackSymbol(node.kind, node.rx, node.ry, time, index);
      ctx.restore();

      const labelX = compact
        ? centerX - node.rx * horizontalScale - 24
        : centerX + node.rx * horizontalScale + 24;
      const labelText = shortPortrait ? node.shortLabel : node.compactLabel;
      const labelWidth = state.viewport.lookUpLabelWidths[index][shortPortrait ? "short" : "compact"] * fit;
      const availableLabelWidth = Math.max(0, (labelX - visibleLeft) * fit - 8);
      const labelHorizontalScale = clamp(availableLabelWidth / labelWidth, .42, 1);
      const labelY = nodeY + 4;
      ctx.save();
      ctx.globalAlpha *= reveal * .84;
      if (compact) {
        ctx.translate(labelX, labelY);
        ctx.scale(labelHorizontalScale, 1);
        line(6, -4, centerX - node.rx * horizontalScale - labelX - 6, -4, node.color, .8);
        label(labelText, 0, 0, labelFonts.compact, "rgba(235,245,232,.94)", "right");
      } else {
        line(centerX + node.rx * horizontalScale + 6, nodeY, labelX - 8, nodeY, node.color, .8);
        label(node.label, labelX, labelY, index === 5 ? labelFonts.study : labelFonts.full, index === 5 ? "#f2d797" : "rgba(224,241,229,.94)");
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawStudyWindowInStack(rx, ry, time) {
    // The original study is unmistakable: window, framed landscape, bookcase, desk, model.
    const w = rx * 1.83, h = ry * 1.53;
    rect(-w / 2, -h / 2, w, h, gradient(-w / 2, -h / 2, -w / 2, h / 2, [[0, "#bc9563"], [.48, "#665040"], [1, "#342f2a"]]));
    rect(-w / 2 + 6, -h / 2 + 5, 37, h - 12, gradient(0, -h / 2, 0, h / 2, [[0, "#a8c8be"], [.6, "#e9cc88"], [1, "#65755c"]]));
    line(-w / 2 + 24, -h / 2 + 5, -w / 2 + 24, h / 2 - 6, "#654b32", 2);
    rect(-34, -h / 2 + 7, 63, 32, gradient(0, -h / 2, 0, -h / 2 + 35, [[0, "#9fbab0"], [1, "#d3ad76"]]), "#d4b274", 2);
    path([[-31, -h / 2 + 29], [-12, -h / 2 + 13], [0, -h / 2 + 27], [13, -h / 2 + 12], [27, -h / 2 + 28], [27, -h / 2 + 38], [-31, -h / 2 + 38]], "#596f54");
    rect(w / 2 - 42, -h / 2 + 5, 35, h - 11, "#34291f", "#bd9b62", 2);
    for (let i = 0; i < 3; i += 1) {
      rect(w / 2 - 36, -h / 2 + 14 + i * 17, 25, 3, "#c1a16c");
      rect(w / 2 - 32, -h / 2 + 4 + i * 17, 6, 11, i % 2 ? "#8a5242" : "#536052");
      rect(w / 2 - 23, -h / 2 + 7 + i * 17, 7, 8, i % 2 ? "#4c5d52" : "#a1714b");
    }
    path([[-w / 2 + 8, h / 2 - 22], [w / 2 - 7, h / 2 - 20], [w / 2 - 9, h / 2 - 13], [-w / 2 + 8, h / 2 - 14]], "#5f4029", "#d0aa6e", 1);
    // Miniature house on the desk, visible as a silhouette in the warm room.
    path([[-18, h / 2 - 19], [0, h / 2 - 37], [18, h / 2 - 19], [18, h / 2 - 13], [-18, h / 2 - 13]], "#9d6243", "#e0ba79", 1);
    path([[-21, h / 2 - 19], [0, h / 2 - 40], [21, h / 2 - 19]], "#52342b", "#e6c184", 1);
    line(0, h / 2 - 18, 0, h / 2 - 13, "#e7cc8e", 2);
    ctx.save(); ctx.globalAlpha *= .22; ellipse(0, 0, rx * .92, ry * .9, "rgba(250,225,165,.17)"); ctx.restore();
  }

  function drawStackSymbol(kind, rx, ry, time, index) {
    if (kind === "grain") {
      circle(0, 0, 13, radial(-4, -5, 0, 20, [[0, "#efffea"], [.35, "#84e5dd"], [.8, "#4c88bc"], [1, "#17263c"]]), "#caffeb", 1.2);
      for (let i = 0; i < 5; i += 1) { const a = time * .4 + i * Math.PI * .4; circle(Math.cos(a) * 21, Math.sin(a) * 11, 1.4, "#c7fff0"); }
    } else if (kind === "crystal") {
      path([[0, -ry * .72], [rx * .16, -ry * .16], [rx * .56, 0], [rx * .08, ry * .66], [-rx * .1, ry * .28], [-rx * .48, 0], [-rx * .11, -ry * .24]], gradient(-rx * .6, -ry * .7, rx * .6, ry * .7, [[0, "#eaffee"], [.4, "#72c7d5"], [1, "#8a73bc"]]), "rgba(243,255,237,.75)", 1);
      line(0, -ry * .65, -rx * .1, ry * .3, "rgba(255,255,255,.62)", 1);
    } else if (kind === "watch") {
      circle(0, 0, Math.min(rx, ry) * .66, "#8c754a", "#efd38f", 2);
      circle(0, 0, Math.min(rx, ry) * .5, "#384641", "#c8ad6d", 2);
      for (let i = 0; i < 8; i += 1) { const a = i * Math.PI / 4 + time * .1; line(Math.cos(a) * 8, Math.sin(a) * 5, Math.cos(a) * 30, Math.sin(a) * 13, "#e5c67d", 1.4); }
      circle(0, 0, 5, "#f4d787");
    } else if (kind === "fiber") {
      for (let i = -3; i <= 3; i += 1) {
        ctx.beginPath(); ctx.moveTo(i * 8, ry * .55); ctx.bezierCurveTo(i * 7 - 7, 0, i * 8 + Math.sin(time + i) * 5, -ry * .42, i * 8, -ry * .67); ctx.strokeStyle = i % 2 ? "#e7ae87" : "#b9746d"; ctx.lineWidth = 4; ctx.stroke();
      }
    } else if (kind === "model") {
      path([[-rx * .55, ry * .38], [-rx * .55, -ry * .08], [0, -ry * .62], [rx * .55, -ry * .08], [rx * .55, ry * .38]], "#b7784c", "#eed09a", 1.3);
      rect(-rx * .38, -ry * .04, rx * .76, ry * .37, "#684937");
      rect(-rx * .15, 0, rx * .3, ry * .34, "#d2a268");
      rect(-rx * .34, -ry * .02, rx * .12, ry * .14, "#b9d3bf");
      rect(rx * .2, -ry * .02, rx * .12, ry * .14, "#b9d3bf");
    }
  }

  // SOUND — low-volume synthesized ambiences; all audio begins after user gesture.
  function initAudio() {
    if (audio || !state.soundEnabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      const audioContext = new AudioContextClass();
      const master = audioContext.createGain(); master.gain.value = .34; master.connect(audioContext.destination);
      const droneGain = audioContext.createGain(); droneGain.gain.value = .07; droneGain.connect(master);
      const drone = audioContext.createOscillator(); drone.type = "sine"; drone.frequency.value = 62; drone.connect(droneGain); drone.start();
      const shimmerGain = audioContext.createGain(); shimmerGain.gain.value = .027; shimmerGain.connect(master);
      const shimmer = audioContext.createOscillator(); shimmer.type = "triangle"; shimmer.frequency.value = 123; shimmer.connect(shimmerGain); shimmer.start();
      const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      let seed = 7231;
      for (let i = 0; i < noiseData.length; i += 1) { seed = (seed * 16807) % 2147483647; noiseData[i] = ((seed / 2147483647) * 2 - 1) * .19; }
      const noise = audioContext.createBufferSource(); noise.buffer = noiseBuffer; noise.loop = true;
      const filter = audioContext.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
      const noiseGain = audioContext.createGain(); noiseGain.gain.value = .1;
      noise.connect(filter); filter.connect(noiseGain); noiseGain.connect(master); noise.start();
      audio = { context: audioContext, master, drone, droneGain, shimmer, shimmerGain, filter, noiseGain };
      audioContext.resume();
      updateSoundMood(activeView().index);
    } catch (_) { audio = null; }
  }

  function updateSoundMood(index) {
    if (!audio || !state.soundEnabled) return;
    const frequencies = [55, 73.42, 110, 146.83, 196, 82.41];
    const air = [300, 880, 1500, 450, 1850, 1100];
    const now = audio.context.currentTime;
    audio.drone.frequency.setTargetAtTime(frequencies[index], now, .5);
    audio.shimmer.frequency.setTargetAtTime(frequencies[index] * (index === 3 ? 3 : 2.01), now, .4);
    audio.filter.frequency.setTargetAtTime(air[index], now, .7);
    audio.noiseGain.gain.setTargetAtTime(index === 2 || index === 4 ? .15 : .075, now, .5);
    if (lastAudioScene !== index) {
      lastAudioScene = index;
      window.clearTimeout(noteTimer);
      scheduleAmbientNote(index);
    }
  }

  function scheduleAmbientNote(index) {
    if (!audio || !state.soundEnabled) return;
    const intervals = [4100, 2700, 3200, 980, 1900, 2300];
    const pitches = [392, 587, 494, 784, 988, 659];
    if (index === 3) playChime(pitches[index] * (Math.random() > .5 ? 1 : .75), .08, .012, "square");
    else if (index !== 2 || Math.random() > .45) playChime(pitches[index] * (Math.random() > .5 ? 1 : 1.25), .45, index === 5 ? .012 : .02);
    noteTimer = window.setTimeout(() => scheduleAmbientNote(index), intervals[index]);
  }

  function playChime(frequency, duration = .45, volume = .035, type = "sine") {
    if (!state.soundEnabled) return;
    if (!audio) { initAudio(); if (!audio) return; }
    try {
      const oscillator = audio.context.createOscillator();
      const gain = audio.context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, audio.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(volume, audio.context.currentTime + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, audio.context.currentTime + duration);
      oscillator.connect(gain); gain.connect(audio.master);
      oscillator.start(); oscillator.stop(audio.context.currentTime + duration + .03);
    } catch (_) { /* A blocked or unavailable audio device should not block exploration. */ }
  }

  function setSound(enabled) {
    state.soundEnabled = enabled;
    ui.soundButton.setAttribute("aria-pressed", String(enabled));
    ui.soundButton.setAttribute("aria-label", `Turn the ambient soundscape ${enabled ? "off" : "on"}`);
    ui.soundState.textContent = enabled ? "ON" : "OFF";
    if (enabled) {
      window.clearTimeout(state.audioSuspendTimer);
      state.audioSuspendTimer = 0;
      const hadAudio = Boolean(audio);
      initAudio();
      if (audio) {
        audio.context.resume();
        audio.master.gain.setTargetAtTime(.34, audio.context.currentTime, .15);
        const index = activeView().index;
        const sameScene = hadAudio && lastAudioScene === index;
        updateSoundMood(index);
        if (sameScene) {
          window.clearTimeout(noteTimer);
          scheduleAmbientNote(index);
        }
      }
    } else {
      window.clearTimeout(noteTimer);
      if (audio) {
        const context = audio.context;
        audio.master.gain.setTargetAtTime(0, context.currentTime, .12);
        state.audioSuspendTimer = window.setTimeout(() => {
          if (!state.soundEnabled && audio?.context === context) context.suspend();
          state.audioSuspendTimer = 0;
        }, 520);
      }
    }
  }

  // Input and UI wiring.
  ui.discovery.addEventListener("click", collectCurrent);
  document.getElementById("camera-button").addEventListener("click", capturePhoto);
  document.getElementById("archive-button").addEventListener("click", openArchive);
  document.getElementById("close-archive").addEventListener("click", closeArchive);
  document.getElementById("return-from-archive").addEventListener("click", () => { closeArchive(); requestScale(0); });
  document.getElementById("return-button").addEventListener("click", () => requestScale(0));
  ui.bigger.addEventListener("click", () => requestScale(Math.max(0, Math.ceil(state.scale - .001) - 1)));
  ui.smaller.addEventListener("click", () => requestScale(Math.min(SCENES.length - 1, Math.floor(state.scale + .001) + 1)));
  ui.stops.forEach((stop) => stop.addEventListener("click", () => chooseStop(Number(stop.dataset.level))));
  ui.lookUp.addEventListener("click", toggleLookUp);
  ui.soundButton.addEventListener("click", () => setSound(!state.soundEnabled));
  ui.archiveDialog.addEventListener("click", (event) => { if (event.target === ui.archiveDialog) closeArchive(); });

  ui.range.addEventListener("pointerdown", () => {
    state.sliderPointerDown = true;
    state.animation = null;
    state.targetScale = state.scale;
    state.lookUp = false;
  });
  ui.range.addEventListener("input", () => {
    const value = clamp(Number(ui.range.value), 0, SCENES.length - 1);
    if (state.sliderPointerDown) {
      if (Math.abs(value - state.scale) > 0.001) state.lastDirection = value > state.scale ? 1 : -1;
      state.scale = value;
      state.targetScale = value;
      state.animation = null;
      state.lookUp = false;
      state.wheelTarget = null;
      window.clearTimeout(state.wheelTimer);
      return;
    }
    requestScale(value);
  });
  ui.range.addEventListener("change", () => {
    const wasScrubbing = state.sliderPointerDown;
    state.sliderPointerDown = false;
    if (!wasScrubbing) requestScale(Number(ui.range.value));
  });
  window.addEventListener("pointerup", () => { state.sliderPointerDown = false; });
  window.addEventListener("pointercancel", () => { state.sliderPointerDown = false; });

  canvas.addEventListener("pointerdown", (event) => {
    state.pointer.x = event.clientX; state.pointer.y = event.clientY; state.pointer.inside = true;
    state.pointer.hoverEnabled = event.pointerType === "mouse" || event.pointerType === "pen";
    state.pointer.hoverIndex = -1;
    state.drag = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false, id: event.pointerId };
    canvas.classList.remove("is-over-anchor");
    canvas.classList.add("is-dragging");
    canvas.setPointerCapture?.(event.pointerId);
    if (state.soundEnabled && !audio) initAudio();
  });
  canvas.addEventListener("pointermove", (event) => {
    state.pointer.x = event.clientX; state.pointer.y = event.clientY; state.pointer.inside = true;
    state.pointer.hoverEnabled = event.pointerType === "mouse" || event.pointerType === "pen";
    if (!state.drag || state.drag.id !== event.pointerId) return;
    const dx = event.clientX - state.drag.lastX;
    const dy = event.clientY - state.drag.lastY;
    if (Math.hypot(event.clientX - state.drag.x, event.clientY - state.drag.y) > 4) state.drag.moved = true;
    if (state.drag.moved) {
      const worldDeltaX = dx / state.viewport.fit;
      const worldDeltaY = dy / state.viewport.fit;
      state.camera.panX = clamp(state.camera.panX + worldDeltaX, -155, 155);
      state.camera.panY = clamp(state.camera.panY + worldDeltaY, -105, 105);
    }
    state.drag.lastX = event.clientX; state.drag.lastY = event.clientY;
  });
  canvas.addEventListener("pointerup", (event) => {
    if (state.drag && state.drag.id === event.pointerId) {
      if (!state.drag.moved) clickWorldAction(event.clientX, event.clientY);
      state.drag = null;
    }
    canvas.classList.remove("is-dragging");
  });
  canvas.addEventListener("pointercancel", () => {
    state.drag = null;
    state.pointer.hoverIndex = -1;
    canvas.classList.remove("is-over-anchor", "is-dragging");
  });
  canvas.addEventListener("pointerleave", () => {
    if (!state.drag) {
      state.pointer.inside = false;
      state.pointer.hoverEnabled = false;
      state.pointer.hoverIndex = -1;
      canvas.classList.remove("is-over-anchor");
    }
  });

  game.addEventListener("wheel", handleWheel, { passive: false });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", () => {
    state.keys.clear();
    state.pointer.inside = false;
    state.pointer.hoverEnabled = false;
    state.pointer.hoverIndex = -1;
    canvas.classList.remove("is-over-anchor", "is-dragging");
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (renderFrameId) window.cancelAnimationFrame?.(renderFrameId);
      renderFrameId = 0;
      state.lastFrame = 0;
      window.clearTimeout(noteTimer);
      noteTimer = 0;
      if (audio) audio.context.suspend();
      return;
    }
    if (audio && state.soundEnabled) {
      audio.context.resume();
      const index = activeView().index;
      updateSoundMood(index);
      if (lastAudioScene === index && !noteTimer) scheduleAmbientNote(index);
    }
    if (!renderFrameId) renderFrameId = requestAnimationFrame(frame);
  });

  const handleMotionPreference = (event) => {
    state.reduceMotion = event.matches;
    if (state.reduceMotion) {
      if (state.lookUp) state.lookUpProgress = 1;
      state.effects.length = 0;
      ui.sceneIntro.classList.remove("is-entering");
      window.clearTimeout(state.sceneIntroTimer);
      if (state.animation) {
        state.animation = {
          startValue: state.scale,
          endValue: state.targetScale,
          startTime: performance.now(),
          duration: 140,
        };
      }
    }
  };
  if (motionQuery?.addEventListener) motionQuery.addEventListener("change", handleMotionPreference);
  else motionQuery?.addListener?.(handleMotionPreference);

  // The first gesture unlocks browser audio policy without interrupting the player.
  document.addEventListener("pointerdown", () => { if (state.soundEnabled && !audio) initAudio(); }, { once: true, capture: true });
  document.addEventListener("keydown", () => { if (state.soundEnabled && !audio) initAudio(); }, { once: true, capture: true });

  materialPatterns = buildMaterialPatterns();
  resize();
  updateArchive();
  renderFrameId = requestAnimationFrame(frame);
})();
