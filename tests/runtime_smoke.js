#!/usr/bin/env node
"use strict";

// Run the shipped IIFE with a dependency-free DOM/Canvas shim. This exercises
// application event paths and persistence decisions; it is not a browser renderer.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

let clock = 1000;
let nextFrameId = 0;
let nextTimerId = 0;
const frames = new Map();
const drawnText = [];
const gradientCalls = [];
const noop = () => {};
const gradient = { addColorStop: noop };
let canvasTransform = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const transformStack = [];
function multiplyTransform(a, b, c, d, e, f) {
  const current = canvasTransform;
  canvasTransform = {
    a: current.a * a + current.c * b,
    b: current.b * a + current.d * b,
    c: current.a * c + current.c * d,
    d: current.b * c + current.d * d,
    e: current.a * e + current.c * f + current.e,
    f: current.b * e + current.d * f + current.f,
  };
}
const mockTextWidth = (text, font) => {
  const fontSize = Number.parseFloat(String(font || "10px").match(/([\d.]+)px/)?.[1] || "10");
  return String(text).length * fontSize * .58;
};
const context2d = new Proxy({
  globalAlpha: 1,
  createLinearGradient: () => gradient,
  createRadialGradient: (...args) => { gradientCalls.push(args); return gradient; },
  createPattern: () => ({}),
}, {
  get(target, key) {
    if (key === "save") return () => transformStack.push({ ...canvasTransform });
    if (key === "restore") return () => { canvasTransform = transformStack.pop() || canvasTransform; };
    if (key === "setTransform") return (...args) => {
      if (args.length === 1 && args[0] && typeof args[0] === "object") canvasTransform = { ...args[0] };
      else canvasTransform = { a: args[0], b: args[1], c: args[2], d: args[3], e: args[4], f: args[5] };
    };
    if (key === "translate") return (x, y) => multiplyTransform(1, 0, 0, 1, x, y);
    if (key === "scale") return (x, y = x) => multiplyTransform(x, 0, 0, y, 0, 0);
    if (key === "rotate") return (angle) => multiplyTransform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), 0, 0);
    if (key === "transform") return (...args) => multiplyTransform(...args);
    if (key === "measureText") return (text) => ({ width: mockTextWidth(text, target.font) });
    if (key === "fillText") return (text, x, y) => {
      const { a, b, c, d, e, f } = canvasTransform;
      drawnText.push({
        text: String(text), x: a * x + c * y + e, y: b * x + d * y + f,
        align: target.textAlign, font: target.font, textWidth: mockTextWidth(text, target.font),
        scaleX: Math.hypot(a, c), scaleY: Math.hypot(b, d),
      });
    };
    if (key in target) return target[key];
    return noop;
  },
  set(target, key, value) {
    target[key] = value;
    return true;
  },
});

class FakeStyle {
  setProperty(name, value) { this[name] = String(value); }
  removeProperty(name) { delete this[name]; }
}

class FakeClassList {
  constructor(element) { this.element = element; }
  get values() { return this.element._classes; }
  add(...names) { names.forEach((name) => this.values.add(name)); }
  remove(...names) { names.forEach((name) => this.values.delete(name)); }
  contains(name) { return this.values.has(name); }
  toggle(name, force) {
    const shouldAdd = force === undefined ? !this.values.has(name) : Boolean(force);
    if (shouldAdd) this.values.add(name);
    else this.values.delete(name);
    return shouldAdd;
  }
}

class FakeElement {
  constructor(tagName = "div", id = "") {
    this.tagName = tagName.toLowerCase();
    this.id = id;
    this.attributes = new Map();
    this.dataset = {};
    this.style = new FakeStyle();
    this._classes = new Set();
    this.classList = new FakeClassList(this);
    this.children = [];
    this.listeners = new Map();
    this._textContent = "";
    this._innerHTML = "";
    this.value = id === "scale-range" ? "0" : "";
    this.hidden = false;
    this.disabled = false;
    this.open = false;
    this.width = 300;
    this.height = 150;
    this.offsetWidth = 0;
  }
  get className() { return [...this._classes].join(" "); }
  set className(value) { this._classes = new Set(String(value).split(/\s+/).filter(Boolean)); }
  get textContent() {
    if (this._textContent) return this._textContent;
    return this.children.map((child) => child.textContent || child._innerHTML || "").join("");
  }
  set textContent(value) {
    this._textContent = String(value);
    this._innerHTML = "";
    this.children = [];
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(value) {
    this._innerHTML = String(value);
    this._textContent = "";
    this.children = [];
  }
  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(listener);
  }
  dispatchEvent(event) {
    if (!event.target) event.target = this;
    if (!event.preventDefault) event.preventDefault = () => { event.defaultPrevented = true; };
    for (const listener of this.listeners.get(event.type) || []) listener(event);
    return !event.defaultPrevented;
  }
  click() { this.dispatchEvent({ type: "click", target: this }); }
  setAttribute(name, value) {
    const text = String(value);
    this.attributes.set(name, text);
    if (name === "open") this.open = true;
    if (name.startsWith("data-")) {
      const key = name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      this.dataset[key] = text;
    }
  }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  removeAttribute(name) {
    this.attributes.delete(name);
    if (name === "open") this.open = false;
  }
  append(...nodes) { nodes.forEach((node) => this.children.push(node)); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  getBoundingClientRect() {
    if (this.id === "world") return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    return { left: 0, top: 0, width: 220, height: 50 };
  }
  getContext(type) { return type === "2d" ? context2d : null; }
  toDataURL() { return "data:image/jpeg;base64,AA=="; }
  setPointerCapture() {}
  showModal() { this.open = true; }
  close() { this.open = false; }
}

class FakeInput extends FakeElement {}
class FakeTextArea extends FakeElement {}

class FakeStorage {
  constructor() { this.values = new Map(); this.failWrites = false; }
  get length() { return this.values.size; }
  getItem(key) { return this.values.get(String(key)) ?? null; }
  setItem(key, value) {
    if (this.failWrites) throw new Error("QuotaExceededError");
    this.values.set(String(key), String(value));
  }
}

const storage = new FakeStorage();
const elements = new Map();
const stops = Array.from({ length: 6 }, (_, level) => {
  const stop = new FakeElement("button", `scale-stop-${level}`);
  stop.className = `scale-stop${level === 0 ? " is-active" : ""}`;
  stop.dataset.level = String(level);
  return stop;
});
const selectors = new Map([
  ["#look-up-button strong", new FakeElement("strong")],
  [".discovery-star", new FakeElement("span")],
  [".scene-intro", new FakeElement("section")],
  [".explorer-hint", new FakeElement("div")],
]);

const documentListeners = new Map();
const windowListeners = new Map();
const document = {
  hidden: false,
  activeElement: null,
  addEventListener(type, listener) {
    if (!documentListeners.has(type)) documentListeners.set(type, []);
    documentListeners.get(type).push(listener);
  },
  dispatchEvent(event) {
    for (const listener of documentListeners.get(event.type) || []) listener(event);
  },
  getElementById(id) {
    if (!elements.has(id)) {
      const tag = id === "world" ? "canvas" : id === "archive-dialog" ? "dialog" : "div";
      elements.set(id, id === "scale-range" ? new FakeInput("input", id) : new FakeElement(tag, id));
    }
    return elements.get(id);
  },
  querySelector(selector) { return selectors.get(selector) || null; },
  querySelectorAll(selector) { return selector === ".scale-stop" ? stops : []; },
  createElement(tagName) {
    return tagName === "input" ? new FakeInput(tagName) : tagName === "textarea" ? new FakeTextArea(tagName) : new FakeElement(tagName);
  },
  createElementNS(_namespace, tagName) { return new FakeElement(tagName); },
};

const motionQuery = {
  matches: false,
  listeners: [],
  addEventListener(_type, listener) { this.listeners.push(listener); },
  addListener(listener) { this.listeners.push(listener); },
  setMatches(matches) {
    this.matches = matches;
    this.listeners.forEach((listener) => listener({ matches }));
  },
};

const window = {
  innerWidth: 1600,
  innerHeight: 900,
  devicePixelRatio: 1,
  navigator: { deviceMemory: 4 },
  localStorage: storage,
  AudioContext: undefined,
  webkitAudioContext: undefined,
  addEventListener(type, listener) {
    if (!windowListeners.has(type)) windowListeners.set(type, []);
    windowListeners.get(type).push(listener);
  },
  dispatchEvent(event) {
    for (const listener of windowListeners.get(event.type) || []) listener(event);
  },
  matchMedia() { return motionQuery; },
  setTimeout() { return ++nextTimerId; },
  clearTimeout: noop,
  requestAnimationFrame(callback) {
    const id = ++nextFrameId;
    frames.set(id, callback);
    return id;
  },
  cancelAnimationFrame(id) { frames.delete(id); },
};

function pump(delta = 16) {
  clock += delta;
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((callback) => callback(clock));
}

const scriptPath = path.join(__dirname, "..", "app.js");
const source = fs.readFileSync(scriptPath, "utf8");
const sandbox = {
  window,
  document,
  localStorage: storage,
  performance: { now: () => clock },
  requestAnimationFrame: window.requestAnimationFrame,
  cancelAnimationFrame: window.cancelAnimationFrame,
  HTMLInputElement: FakeInput,
  HTMLTextAreaElement: FakeTextArea,
  console,
};
vm.runInNewContext(source, sandbox, { filename: "app.js" });

const byId = (id) => document.getElementById(id);
const goTo = (level) => {
  stops[level].click();
  pump(6200);
};

pump();
assert.equal(byId("scene-title").textContent, "The study");
assert.equal(byId("archive-storage-status").textContent, "SAVE STATUS APPEARS AFTER YOUR FIRST FIND");
assert.equal(selectors.get(".discovery-star").children[0].tagName, "svg", "the active curiosity should use its authored vector mark");
assert.equal(selectors.get(".discovery-star").children[0].children.length, 5, "the study should show its thimble mark");

const canvas = byId("world");
canvas.dispatchEvent({ type: "pointermove", pointerType: "mouse", pointerId: 1, clientX: 800, clientY: 452 });
pump();
assert.equal(canvas.classList.contains("is-over-anchor"), true, "hovering the scale anchor should expose its interaction state");
canvas.dispatchEvent({ type: "pointerleave" });
pump();
assert.equal(canvas.classList.contains("is-over-anchor"), false, "leaving the scale anchor should clear its hover state");

// The documented bright-center click must traverse through the real event path.
canvas.dispatchEvent({ type: "pointerdown", pointerType: "mouse", pointerId: 2, clientX: 800, clientY: 452 });
canvas.dispatchEvent({ type: "pointerup", pointerType: "mouse", pointerId: 2, clientX: 800, clientY: 452 });
pump(1300);
assert.equal(byId("scene-title").textContent, "The model village");
assert.equal(selectors.get(".discovery-star").children[0].children.length, 2, "the active relic mark should change with scale");

const expectedTitles = [
  "The study", "The model village", "A country of thread",
  "The watch within", "The glass orchard", "A universe in dust",
];
for (let level = 2; level < expectedTitles.length; level += 1) {
  goTo(level);
  assert.equal(byId("scene-title").textContent, expectedTitles[level]);
}
gradientCalls.length = 0;
pump();
assert.equal(gradientCalls.some(([x, y, inner, _x2, _y2, radius]) => x === 1190 && y === 710 && inner === 0 && radius === 49), true, "an undiscovered pigment star should still be drawn in its world");

const fullStackLabels = new Set([
  "PIGMENT GRAIN · 1:63M", "GLASS ORNAMENT · 1:8.0M", "POCKET WATCH · 1:1.2M",
  "CARPET FIBRES · 1:6,400", "MINIATURE STUDY · 1:32", "YOUR STUDY · HUMAN SCALE · 1:1",
]);
const compactStackLabels = new Set([
  "PIGMENT · 1:63M", "CRYSTAL · 1:8.0M", "WATCH · 1:1.2M",
  "THREAD · 1:6,400", "MODEL · 1:32", "STUDY · 1:1",
]);
const shortStackLabels = new Set([
  "PIGMENT 1:63M", "CRYSTAL 1:8.0M", "WATCH 1:1.2M",
  "THREAD 1:6,400", "MODEL 1:32", "STUDY 1:1",
]);
const stackLabelsSeen = (labels) => new Set(drawnText.map(({ text }) => text).filter((text) => labels.has(text)));

drawnText.length = 0;
byId("look-up-button").click();
pump(16);
assert.match(byId("scene-caption").textContent, /study is still around every layer/i);
assert.equal(byId("look-up-button").getAttribute("aria-pressed"), "true");
assert.equal(byId("game").classList.contains("is-looking-up"), true, "the signature composition should expose its responsive presentation state");
assert.equal(selectors.get("#look-up-button strong").textContent, "FOLLOW THE LIGHT UP");
assert.deepEqual([...stackLabelsSeen(fullStackLabels)], ["PIGMENT GRAIN · 1:63M"], "LOOK UP should begin at the pigment layer, not reveal the whole stack at once");
pump(800);
const intermediateStack = [...stackLabelsSeen(fullStackLabels)];
assert.ok(intermediateStack.length > 1 && intermediateStack.length < 6, "the return path should unfold in stages");
assert.deepEqual(intermediateStack, [...fullStackLabels].slice(0, intermediateStack.length), "the reveal should progress in order from pigment toward the study");
pump(1100);
assert.deepEqual([...stackLabelsSeen(fullStackLabels)], [...fullStackLabels], "the complete six-scale chain should resolve in order");
assert.equal(selectors.get("#look-up-button strong").textContent, "YOU FOUND THE ROOM");
const fullLabels = drawnText.filter(({ text }) => fullStackLabels.has(text));
assert.ok(labelsFitViewport(fullLabels, 1600, 900, 80, 820), `desktop labels should remain in bounds at their authored sizes: ${JSON.stringify(fullLabels)}`);

// The six layers and their scale labels must remain inside a narrow portrait viewport.
drawnText.length = 0;
window.innerWidth = 390;
window.innerHeight = 844;
window.dispatchEvent({ type: "resize" });
pump();
assert.equal(stackLabelsSeen(compactStackLabels).size, 6, "portrait LOOK UP should keep all six concise scale labels");
function labelsFitViewport(labels, width, height, minY, maxY) {
  return labels.every(({ x, y, align, font, textWidth, scaleX, scaleY }) => {
    const fontSize = Number.parseFloat(font.match(/([\d.]+)px/)[1]);
    const cssFontSize = fontSize * scaleY;
    const renderedWidth = textWidth * scaleX;
    const textLeft = align === "right" ? x - renderedWidth : x;
    const textRight = align === "right" ? x : x + renderedWidth;
    return textLeft >= 8 && textRight <= width - 8 && y >= minY && y <= maxY
      && ["left", "right"].includes(align) && cssFontSize >= 8.9;
  });
}
const portraitLabels = drawnText.filter(({ text }) => compactStackLabels.has(text));
assert.ok(labelsFitViewport(portraitLabels, 390, 844, 200, 700), `portrait labels should remain right-aligned, in bounds, and at least 9 CSS pixels high: ${JSON.stringify(portraitLabels)}`);

// A short phone gets a tighter vertical stack so it clears the moved LOOK UP control and scale dock.
drawnText.length = 0;
window.innerWidth = 320;
window.innerHeight = 568;
window.dispatchEvent({ type: "resize" });
pump();
assert.equal(stackLabelsSeen(shortStackLabels).size, 6, "short portrait should still show all six concise scales");
const shortLabels = drawnText.filter(({ text }) => shortStackLabels.has(text));
assert.ok(labelsFitViewport(shortLabels, 320, 568, 150, 500), `short portrait labels should remain in bounds, readable, and off the screen edge: ${JSON.stringify(shortLabels)}`);

// The compressed layout also needs to keep the chain readable on short landscape screens.
drawnText.length = 0;
window.innerWidth = 568;
window.innerHeight = 320;
window.dispatchEvent({ type: "resize" });
pump();
assert.equal(stackLabelsSeen(compactStackLabels).size, 6, "short landscape should retain all six scale labels");
const landscapeLabels = drawnText.filter(({ text }) => compactStackLabels.has(text));
assert.ok(labelsFitViewport(landscapeLabels, 568, 320, 60, 290), `short landscape labels should remain within the compressed viewport: ${JSON.stringify(landscapeLabels)}`);

// Reduced motion skips the staged reveal rather than leaving the player mid-transition.
drawnText.length = 0;
window.innerWidth = 320;
window.innerHeight = 568;
window.dispatchEvent({ type: "resize" });
pump();
motionQuery.setMatches(true);
byId("look-up-button").click();
pump();
assert.equal(byId("game").classList.contains("is-looking-up"), false);
byId("look-up-button").click();
pump();
assert.equal(stackLabelsSeen(shortStackLabels).size, 6, "reduced motion should show the complete stack immediately");
assert.equal(selectors.get("#look-up-button strong").textContent, "YOU FOUND THE ROOM");
byId("discovery-button").click();
assert.match(byId("toast").textContent, /carried back to the study/i);
const savedSession = JSON.parse(storage.getItem("room-contains-infinity-field-edition-v1"));
assert.equal(savedSession.discovered.includes(5), true, "collected curiosities should persist");
gradientCalls.length = 0;
pump();
assert.equal(gradientCalls.some(([x, y, inner, _x2, _y2, radius]) => x === 1190 && y === 710 && inner === 0 && radius === 49), false, "the collected pigment star should leave its original world");
byId("camera-button").click();
assert.equal(byId("photo-count").textContent, "1 / 8");
assert.equal(JSON.parse(storage.getItem("room-contains-infinity-field-edition-v1")).photos.length, 1, "field photographs should persist");
byId("archive-button").click();
const pigmentCard = byId("curiosity-grid").children[5];
assert.equal(pigmentCard.children[0].children[0].tagName, "svg", "archive curiosities should use authored vector marks");
assert.equal(pigmentCard.children[1].children[2].textContent, "A pinprick of living blue", "a collected curiosity should reveal its field description");
assert.equal(byId("archive-storage-status").textContent, "SAVED ON THIS DEVICE", "a successful collection should report device persistence");

// A quota/storage failure must remain visible instead of being overwritten by success feedback.
storage.failWrites = true;
goTo(2);
byId("discovery-button").click();
assert.match(byId("toast").textContent, /kept for this visit; device storage is unavailable/i);
assert.equal(byId("archive-storage-status").textContent, "THIS VISIT ONLY · DEVICE STORAGE UNAVAILABLE", "the exhibition must not claim a failed save succeeded");
const storedBeforeFailedWrites = JSON.parse(storage.getItem("room-contains-infinity-field-edition-v1"));
assert.equal(storedBeforeFailedWrites.discovered.includes(2), false, "failed persistence must not pretend the discovery was saved");
byId("camera-button").click();
assert.match(byId("toast").textContent, /kept for this visit only/i);

byId("return-button").click();
pump(6200);
assert.equal(byId("scene-title").textContent, "The study");
assert.equal(byId("scale-range").value, "0");

window.dispatchEvent({ type: "blur" });
assert.equal(frames.size, 1, "the visible game should have one queued animation frame");
document.hidden = true;
document.dispatchEvent({ type: "visibilitychange" });
assert.equal(frames.size, 0, "the render loop should pause while the page is hidden");
document.hidden = false;
document.dispatchEvent({ type: "visibilitychange" });
assert.equal(frames.size, 1, "the render loop should resume with one frame on return");
pump();

// Malformed-but-valid JSON must not crash startup or leak stale collection state.
storage.values.set("room-contains-infinity-field-edition-v1", "null");
assert.doesNotThrow(() => vm.runInNewContext(source, sandbox, { filename: "app.js:invalid-save" }));
assert.equal(byId("archive-storage-status").textContent, "SAVE STATUS APPEARS AFTER YOUR FIRST FIND");

console.log("Runtime smoke passed: six scales, anchor hover/click, staged and responsive LOOK UP, reduced-motion completion, collected-world state, archive/photos, storage feedback, return, and visibility lifecycle.");
