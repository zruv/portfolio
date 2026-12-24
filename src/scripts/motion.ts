/**
 * Bidirectional scroll-scrubbed motion engine + complete low-power kill switch.
 * Exposes window.__zruvMotion.setEnabled(boolean) for clean teardown / re-init.
 */

export interface MotionAPI {
  setEnabled: (enabled: boolean) => void;
  isEnabled: () => boolean;
  redrawSignal: () => void;
}

declare global {
  interface Window {
    __zruvMotion?: MotionAPI;
  }
}

const STORAGE_KEY = "zruv-motion";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#<>[]_";
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

let booted = false;
let enabled = true;
let scrollRafId = 0;
let ambientRafId = 0;
let crosshairRafId = 0;
let measureTimer = 0;
let ambientLast = 0;
let resizeObserver: ResizeObserver | null = null;
let smoothY = 0;
let prevSmoothY = 0;
let smoothVel = 0;
let lastDir: "down" | "up" = "down";
let bootedConsole = false;
let railIndex = -1;
let maxScroll = 1;

// Cached DOM + layout geometry (measured once, refreshed on resize/RO only)
interface SectionGeom {
  el: HTMLElement;
  id: string;
  top: number;
  height: number;
}
let sections: SectionGeom[] = [];
let logNodes: Array<{ el: HTMLElement; top: number }> = [];
let marquees: HTMLElement[] = [];
let railTicks: HTMLElement[] = [];
let depthEl: HTMLElement | null = null;
let consoleEl: HTMLElement | null = null;
let consoleOutput: HTMLElement | null = null;
let heroEl: HTMLElement | null = null;
let aboutEl: HTMLElement | null = null;
let logEl: HTMLElement | null = null;

const cleanups: Array<() => void> = [];
let scrambleTimers: number[] = [];
const timeouts: number[] = [];

type WaveMode = "sine" | "pwm" | "uart" | "chirp";
let signalMode: WaveMode = "sine";
let signalPhase = 0;
let signalCanvas: HTMLCanvasElement | null = null;
let signalSize = { w: 0, h: 0 };
let signalColors = { bg: "#F4F4F0", accent: "#FF4500", grid: "#0D0D0D" };

const addWinListener = <K extends keyof WindowEventMap>(
  type: K,
  fn: (e: WindowEventMap[K]) => void,
  opts?: AddEventListenerOptions
) => {
  window.addEventListener(type, fn as EventListener, opts);
  cleanups.push(() => window.removeEventListener(type, fn as EventListener, opts));
};

const cacheSignalColors = () => {
  const cs = getComputedStyle(document.documentElement);
  signalColors = {
    bg: cs.getPropertyValue("--bg").trim() || "#F4F4F0",
    accent: cs.getPropertyValue("--accent").trim() || "#FF4500",
    grid: cs.getPropertyValue("--border").trim() || "#0D0D0D",
  };
};

// Layout-based document top; unaffected by CSS transforms on sliding wrappers.
function docTop(el: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

// ---------------------------------------------------------------------------
//  Oscilloscope canvas (single static frame when motion is off)
// ---------------------------------------------------------------------------
function drawSignalFrame(vel = 0) {
  const canvas = signalCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, signalSize.w || Math.floor(canvas.getBoundingClientRect().width));
  const h = Math.max(1, signalSize.h || Math.floor(canvas.getBoundingClientRect().height));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const { bg, accent, grid } = signalColors;
  const mid = h / 2;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Engineering grid
  ctx.strokeStyle = grid;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 24) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = 0; y <= h; y += 24) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
  }
  ctx.stroke();

  // Center axis
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.moveTo(0, mid + 0.5);
  ctx.lineTo(w, mid + 0.5);
  ctx.stroke();

  // Velocity burst modulates frequency / phase
  const burst = 1 + Math.min(Math.abs(vel), 60) / 35;
  const amp = h * 0.3;
  const step = 2;

  ctx.globalAlpha = 1;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();

  for (let x = 0; x <= w; x += step) {
    const t = x / w;
    let y = mid;
    switch (signalMode) {
      case "sine": {
        const f = 6 * burst;
        y = mid - Math.sin(t * Math.PI * 2 * f + signalPhase) * amp;
        break;
      }
      case "pwm": {
        const f = 4 * burst;
        const duty = (((t * f + signalPhase / (Math.PI * 2)) % 1) + 1) % 1;
        y = mid - (duty < 0.35 ? amp : -amp);
        break;
      }
      case "uart": {
        // 8N1 frame: start(0), 8 data bits, stop(1)
        const bitIndex = Math.floor(
          ((((t * 3 * burst + signalPhase / (Math.PI * 2)) % 1) + 1) % 1) * 10
        );
        const bits = [0, 1, 0, 1, 1, 0, 0, 1, 0, 1];
        y = mid - (bits[bitIndex] ? amp : -amp);
        break;
      }
      case "chirp": {
        const f0 = 3;
        const f1 = 18 * burst;
        const phase =
          Math.PI * 2 * (f0 * t + ((f1 - f0) * t * t) / 2) + signalPhase;
        y = mid - Math.sin(phase) * amp;
        break;
      }
    }
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Sweep head
  const headX = (((signalPhase / (Math.PI * 2)) % 1) + 1) % 1 * w;
  ctx.fillStyle = accent;
  ctx.fillRect(Math.floor(headX), mid - 6, 2, 12);
}

// ---------------------------------------------------------------------------
//  Text scramble / decode
// ---------------------------------------------------------------------------
function scramble(el: HTMLElement) {
  if (!enabled) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const original = (
    el.dataset.scrambleText ??
    el.textContent ??
    ""
  ).trim();
  if (!original) return;
  el.dataset.scrambleText = original;
  el.classList.add("scramble-active");

  const frames = 12;
  let frame = 0;
  const timer = window.setInterval(() => {
    if (!enabled) {
      window.clearInterval(timer);
      el.textContent = original;
      el.classList.remove("scramble-active");
      return;
    }
    frame += 1;
    const locked = Math.floor(original.length * (frame / frames));
    let out = "";
    for (let i = 0; i < original.length; i += 1) {
      const ch = original[i];
      out +=
        ch === " " || ch === "\n" || i < locked
          ? ch
          : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (frame >= frames) {
      window.clearInterval(timer);
      el.textContent = original;
      el.classList.remove("scramble-active");
    }
  }, 28);
  scrambleTimers.push(timer);
}

function clearScramble() {
  scrambleTimers.forEach((t) => window.clearInterval(t));
  scrambleTimers = [];
  document
    .querySelectorAll<HTMLElement>(
      "[data-scramble-onload], [data-scramble-hover], [data-scramble-text]"
    )
    .forEach((el) => {
      if (el.dataset.scrambleText) {
        el.textContent = el.dataset.scrambleText;
        el.classList.remove("scramble-active");
      }
    });
}

// ---------------------------------------------------------------------------
//  Cached geometry (no layout reads inside scroll ticks)
// ---------------------------------------------------------------------------
function measure() {
  const root = document.documentElement;
  maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);

  sections = Array.from(
    document.querySelectorAll<HTMLElement>("[data-scroll-section]")
  ).map((el) => ({
    el,
    id: el.id,
    top: docTop(el),
    height: el.offsetHeight,
  }));

  logNodes = Array.from(
    document.querySelectorAll<HTMLElement>("[data-log-node]")
  ).map((el) => ({ el, top: docTop(el) }));

  marquees = Array.from(document.querySelectorAll<HTMLElement>("[data-marquee]"));
  railTicks = Array.from(document.querySelectorAll<HTMLElement>("[data-rail-tick]"));
  depthEl = document.getElementById("telemetry-depth");
  consoleEl = document.getElementById("console");
  consoleOutput = document.getElementById("console-output");
  heroEl = document.getElementById("top");
  aboutEl = document.getElementById("about");
  logEl = document.getElementById("log");

  // getBoundingClientRect on SVG + HTML tracks works for loop distance
  marquees.forEach((track) => {
    track.dataset.marqueeWidth = String(
      Math.max(1, track.getBoundingClientRect().width / 2)
    );
  });

  if (signalCanvas) {
    const r = signalCanvas.getBoundingClientRect();
    signalSize = { w: Math.floor(r.width), h: Math.floor(r.height) };
  }

  railIndex = -1;
  drawSignalFrame(enabled ? smoothVel : 0);
  scheduleScrollFrame();
}

function queueMeasure() {
  window.clearTimeout(measureTimer);
  measureTimer = window.setTimeout(() => {
    measureTimer = 0;
    if (enabled) measure();
  }, 120);
}

// ---------------------------------------------------------------------------
//  Scroll-scrub rAF (snappy lerp, halts completely at idle)
// ---------------------------------------------------------------------------
function scrollFrame() {
  scrollRafId = 0;
  if (!enabled) return;

  const root = document.documentElement;
  const target = window.scrollY;
  const diff = target - smoothY;
  // Snappy 0.26 lerp tracks the native wheel/trackpad position tightly
  smoothY = Math.abs(diff) < 0.1 ? target : smoothY + diff * 0.26;

  const rawVel = smoothY - prevSmoothY;
  prevSmoothY = smoothY;
  smoothVel += (rawVel - smoothVel) * 0.3;
  if (Math.abs(smoothVel) < 0.02) smoothVel = 0;

  if (smoothVel > 0.12) lastDir = "down";
  else if (smoothVel < -0.12) lastDir = "up";

  const p = clamp(smoothY / maxScroll, 0, 1);
  const speedFactor = clamp(1 + Math.abs(smoothVel) / 22, 1, 4);
  const signedVel = clamp(smoothVel, -60, 60);

  root.style.setProperty("--scroll-y", `${smoothY.toFixed(1)}px`);
  root.style.setProperty("--scroll-p", p.toFixed(4));
  root.style.setProperty("--scroll-vel", signedVel.toFixed(2));
  root.style.setProperty("--marquee-speed", speedFactor.toFixed(3));
  root.style.setProperty("--scroll-progress", `${(p * 100).toFixed(1)}%`);
  if (root.getAttribute("data-scroll-dir") !== lastDir) {
    root.setAttribute("data-scroll-dir", lastDir);
  }

  if (depthEl) {
    depthEl.textContent = `Y:${String(Math.round(smoothY)).padStart(4, "0")}px`;
  }

  const vh = window.innerHeight;
  let workEnter = 0;
  let contactEnter = 0;
  let logTop = 0;
  let logVisible = false;
  let consoleP = 0;

  // Per-section local progress from cached layout geometry (deterministic & reversible)
  for (const s of sections) {
    const top = s.top - smoothY;
    const span = vh + s.height;
    const secP = clamp((vh - top) / span, 0, 1);
    const center = top + s.height / 2;
    const secOffset = clamp((vh / 2 - center) / (span / 2), -1, 1);
    const secEnter = clamp((vh - top) / (vh * 0.8), 0, 1);

    s.el.style.setProperty("--sec-p", secP.toFixed(4));
    s.el.style.setProperty("--sec-offset", secOffset.toFixed(4));
    s.el.style.setProperty("--sec-enter", secEnter.toFixed(4));
    s.el.classList.toggle("is-in-band", Math.abs(secOffset) <= 0.6);

    if (s.id === "work") workEnter = secEnter;
    else if (s.id === "contact") contactEnter = secEnter;
    else if (s.id === "log") {
      logTop = top;
      logVisible = top < vh;
    } else if (s.id === "console") consoleP = secP;
  }

  // Curtain dim on the previous section
  if (heroEl) heroEl.style.setProperty("--curtain-dim", clamp(workEnter, 0, 1).toFixed(3));
  if (aboutEl) aboutEl.style.setProperty("--curtain-dim", clamp(contactEnter, 0, 1).toFixed(3));

  // BuildLog vertical spine nodes (cached positions)
  const spineY = smoothY + vh * 0.6;
  for (const node of logNodes) {
    node.el.classList.toggle("is-active", logVisible && node.top <= spineY);
  }

  // Terminal border scanline + one-time boot
  if (consoleEl) {
    consoleEl.style.setProperty("--scan-p", consoleP.toFixed(4));
    if (!bootedConsole && consoleP > 0.22) {
      bootedConsole = true;
      consoleEl.setAttribute("data-booted", "true");
      if (consoleOutput) {
        const line = document.createElement("div");
        line.className = "console-line console-line-dim";
        line.textContent = "> boot sequence complete — type `help`";
        consoleOutput.appendChild(line);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
      }
    }
  }

  // Vernier rail highlight
  if (railTicks.length) {
    const idx = Math.round(p * (railTicks.length - 1));
    if (idx !== railIndex) {
      railIndex = idx;
      railTicks.forEach((tick, i) => {
        const d = Math.abs(i - idx);
        tick.classList.toggle("is-active", d === 0);
        tick.classList.toggle("is-near", d === 1);
      });
    }
  }

  // Idle-stop: no further scroll rAF until the next real scroll event
  if (smoothY !== target || smoothVel !== 0) {
    scrollRafId = window.requestAnimationFrame(scrollFrame);
  }
}

function scheduleScrollFrame() {
  if (!enabled || scrollRafId) return;
  scrollRafId = window.requestAnimationFrame(scrollFrame);
}

// ---------------------------------------------------------------------------
//  Ambient loop (marquee + oscilloscope) — independent of scroll idle state
// ---------------------------------------------------------------------------
function ambientFrame(now: number) {
  if (!enabled) return;
  const dt = ambientLast ? Math.min(64, now - ambientLast) : 16;
  ambientLast = now;

  const dirSign = lastDir === "up" ? -1 : 1;
  const speedFactor = clamp(1 + Math.abs(smoothVel) / 22, 1, 4);
  const drift = (dt / 1000) * 46 * dirSign * speedFactor;

  for (const track of marquees) {
    const distance = Number(track.dataset.marqueeWidth || 0);
    if (!distance) continue;
    let offset = Number(track.dataset.marqueeOffset || 0) + drift;
    offset = ((offset % distance) + distance) % distance;
    track.dataset.marqueeOffset = String(offset);
    track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
  }

  if (signalCanvas) {
    signalPhase += dt * 0.0024 * (1 + Math.abs(smoothVel) / 30) * dirSign;
    drawSignalFrame(smoothVel);
  }

  ambientRafId = window.requestAnimationFrame(ambientFrame);
}

// ---------------------------------------------------------------------------
//  Crosshair cursor (independent rAF, cleanly cancelled on teardown)
// ---------------------------------------------------------------------------
function initCrosshair() {
  const cursor = document.getElementById("zruv-crosshair");
  if (!cursor || window.matchMedia("(pointer: coarse)").matches) return;
  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;

  const onMove = (e: MouseEvent) => {
    tx = e.clientX;
    ty = e.clientY;
    cursor.classList.add("is-live");
  };
  window.addEventListener("mousemove", onMove, { passive: true });
  cleanups.push(() => window.removeEventListener("mousemove", onMove));

  const tick = () => {
    cx += (tx - cx) * 0.28;
    cy += (ty - cy) * 0.28;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    crosshairRafId = window.requestAnimationFrame(tick);
  };
  crosshairRafId = window.requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------
//  Enable / disable (hard teardown)
// ---------------------------------------------------------------------------
function resetStatic() {
  const root = document.documentElement;
  maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
  const p = clamp(window.scrollY / maxScroll, 0, 1);
  root.style.setProperty("--scroll-progress", `${(p * 100).toFixed(1)}%`);
  root.removeAttribute("data-scroll-dir");

  if (depthEl) {
    depthEl.textContent = `Y:${String(Math.round(window.scrollY)).padStart(4, "0")}px`;
  }

  for (const s of sections) {
    s.el.style.removeProperty("--sec-p");
    s.el.style.removeProperty("--sec-offset");
    s.el.style.removeProperty("--sec-enter");
    s.el.style.removeProperty("--curtain-dim");
    s.el.style.removeProperty("--scan-p");
    s.el.classList.remove("is-in-band");
  }
  for (const track of marquees) {
    track.style.transform = "none";
  }
  for (const node of logNodes) {
    node.el.classList.remove("is-active");
  }
  for (const tick of railTicks) {
    tick.classList.remove("is-active", "is-near");
  }
  railIndex = -1;

  const cursor = document.getElementById("zruv-crosshair");
  cursor?.classList.remove("is-live");
  if (cursor) cursor.style.transform = "none";

  drawSignalFrame(0);
}

function teardown() {
  document.documentElement.classList.remove("js-motion");
  if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
  scrollRafId = 0;
  if (ambientRafId) window.cancelAnimationFrame(ambientRafId);
  ambientRafId = 0;
  if (crosshairRafId) window.cancelAnimationFrame(crosshairRafId);
  crosshairRafId = 0;
  window.clearTimeout(measureTimer);
  measureTimer = 0;
  resizeObserver?.disconnect();
  resizeObserver = null;
  cleanups.splice(0).forEach((fn) => fn());
  timeouts.splice(0).forEach((t) => window.clearTimeout(t));
  clearScramble();
  resetStatic();
}

function initialize() {
  const root = document.documentElement;
  root.classList.add("js-motion");
  cacheSignalColors();
  smoothY = window.scrollY;
  prevSmoothY = smoothY;
  smoothVel = 0;
  ambientLast = 0;
  root.setAttribute("data-scroll-dir", "down");

  measure();

  // Passive scroll wakes the idle-stopped scroll rAF; native wheel untouched.
  addWinListener("scroll", scheduleScrollFrame, { passive: true });
  addWinListener("resize", queueMeasure, { passive: true });

  const frame = document.querySelector(".site-frame");
  if (frame && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(queueMeasure);
    resizeObserver.observe(frame);
    cleanups.push(() => resizeObserver?.disconnect());
  }
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (enabled) queueMeasure();
    });
  }

  // Scramble bindings
  document.querySelectorAll<HTMLElement>("[data-scramble-onload]").forEach((el, i) => {
    timeouts.push(
      window.setTimeout(() => {
        if (enabled) scramble(el);
      }, 120 + i * 160)
    );
  });
  document.querySelectorAll<HTMLElement>("[data-scramble-hover]").forEach((el) => {
    const fire = () => scramble(el);
    el.addEventListener("mouseenter", fire);
    el.addEventListener("focusin", fire);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", fire);
      el.removeEventListener("focusin", fire);
    });
  });

  initCrosshair();
  ambientRafId = window.requestAnimationFrame(ambientFrame);
}

function syncControls(isOn: boolean) {
  document.documentElement.setAttribute("data-motion", isOn ? "on" : "off");
  document.querySelectorAll<HTMLElement>("[data-fx-btn]").forEach((btn) => {
    const active = btn.dataset.fxBtn === (isOn ? "on" : "off");
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  const label = document.getElementById("fx-active-label");
  if (label) label.textContent = isOn ? "ON" : "OFF";
  const status = document.getElementById("signal-fx-status");
  if (status) status.textContent = isOn ? "[FX: ACTIVE]" : "[FX: STATIC FRAME]";
}

function setEnabled(next: boolean) {
  const readingOn = document.documentElement.getAttribute("data-reading") === "on";
  const normalized = Boolean(next) && !readingOn;
  if (booted && normalized === enabled) return;
  enabled = normalized;
  syncControls(enabled);
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    /* storage unavailable */
  }

  teardown();
  if (enabled) initialize();

  document.dispatchEvent(
    new CustomEvent<boolean>("zruv:motion", { detail: enabled })
  );
}

function boot() {
  signalCanvas = document.getElementById("signal-canvas") as HTMLCanvasElement | null;
  cacheSignalColors();

  const saved = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  })();
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const readingOn = document.documentElement.getAttribute("data-reading") === "on";
  const initial =
    !readingOn &&
    (saved === "on" || saved === "off" ? saved === "on" : !prefersReduced);

  enabled = initial;
  syncControls(initial);
  try {
    localStorage.setItem(STORAGE_KEY, initial ? "on" : "off");
  } catch {
    /* storage unavailable */
  }

  document.querySelectorAll<HTMLElement>("[data-fx-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setEnabled(
        document.documentElement.getAttribute("data-motion") !== "on"
      );
    });
  });

  // Explicit smooth anchors on click only; no global scroll-behavior: smooth
  document.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>(
      'a[href^="#"]'
    );
    const hash = link?.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({
      behavior:
        document.documentElement.getAttribute("data-motion") === "on"
          ? "smooth"
          : "auto",
      block: "start",
    });
    history.pushState(null, "", hash);
  });

  // Persistent control bus (survives teardown / re-init)
  document.addEventListener("zruv:toggle-motion", () => setEnabled(!enabled));
  document.addEventListener("zruv:set-motion", (e) => {
    const detail = (e as CustomEvent<boolean>).detail;
    if (typeof detail === "boolean") setEnabled(detail);
  });
  document.addEventListener("zruv:theme", () => {
    cacheSignalColors();
    drawSignalFrame(enabled ? smoothVel : 0);
  });
  document.addEventListener("zruv:signal-mode", (e) => {
    const mode = (e as CustomEvent<WaveMode>).detail;
    if (mode === "sine" || mode === "pwm" || mode === "uart" || mode === "chirp") {
      signalMode = mode;
    }
    drawSignalFrame(0); // one crisp static frame even when motion is off
  });

  booted = true;
  if (initial) initialize();
  else measure(); // cache geometry + draw one static frame; no rAF started

  document.dispatchEvent(
    new CustomEvent<boolean>("zruv:motion", { detail: initial })
  );
}

window.__zruvMotion = {
  setEnabled,
  isEnabled: () => enabled,
  redrawSignal: () => drawSignalFrame(0),
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
