export type Theme = "light" | "dark" | "blueprint" | "terminal";

const THEMES: Theme[] = ["light", "dark", "blueprint", "terminal"];
const STORAGE_KEY = "zruv-theme";

export function getTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme") as Theme | null;
  return attr && THEMES.includes(attr) ? attr : "light";
}

export function setTheme(next: Theme, options: { flash?: boolean } = {}) {
  if (!THEMES.includes(next)) return;
  const prev = getTheme();
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionOff = document.documentElement.getAttribute("data-motion") === "off";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage unavailable */
  }

  // Sync all theme selector buttons / chips
  document.querySelectorAll<HTMLElement>("[data-theme-btn]").forEach((btn) => {
    const active = btn.dataset.themeBtn === next;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });

  const label = document.getElementById("theme-active-label");
  if (label) label.textContent = next.toUpperCase();

  // Brief 150ms CRT/scan flash when entering terminal or blueprint
  if (
    options.flash !== false &&
    !prefersReducedMotion &&
    !motionOff &&
    prev !== next &&
    (next === "terminal" || next === "blueprint")
  ) {
    const flash = document.getElementById("theme-flash");
    if (flash) {
      flash.classList.remove("is-flashing");
      // force reflow so the animation restarts
      void (flash as HTMLElement).offsetWidth;
      flash.classList.add("is-flashing");
    }
  }

  document.dispatchEvent(
    new CustomEvent<Theme>("zruv:theme", { detail: next })
  );
}

// ---------------------------------------------------------------------------
//  Telemetry: IST clock + session uptime (scroll depth/progress owned by motion.ts)
// ---------------------------------------------------------------------------
function initTelemetry() {
  const clock = document.getElementById("ist-clock");
  const uptime = document.getElementById("telemetry-uptime");
  const started = Date.now();

  const formatIST = () =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());

  const pad = (n: number, len = 2) => String(n).padStart(len, "0");

  const updateUptime = () => {
    if (!uptime) return;
    const secs = Math.floor((Date.now() - started) / 1000);
    const hh = Math.floor(secs / 3600);
    const mm = Math.floor((secs % 3600) / 60);
    const ss = secs % 60;
    uptime.textContent = `UP:${pad(hh * 60 + mm)}:${pad(ss)}s`;
  };

  const tickClock = () => {
    if (!clock) return;
    const t = formatIST();
    clock.textContent = t;
    clock.setAttribute("datetime", t);
  };

  tickClock();
  updateUptime();
  window.setInterval(tickClock, 1000);
  window.setInterval(updateUptime, 1000);
}

// ---------------------------------------------------------------------------
//  Boot
// ---------------------------------------------------------------------------
function boot() {
  setTheme(getTheme(), { flash: false });
  initTelemetry();

  document.querySelectorAll<HTMLElement>("[data-theme-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.themeBtn as Theme | undefined;
      if (theme) setTheme(theme);
    });
  });

  // Allow CommandBar / embedded Terminal to drive the theme engine
  document.addEventListener("zruv:set-theme", (e) => {
    const theme = (e as CustomEvent<Theme>).detail;
    if (theme) setTheme(theme);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
