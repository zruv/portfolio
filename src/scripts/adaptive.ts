/**
 * Deterministic, local-only interest tracker (ZRUV-001).
 * No cookies, no tracking servers — pure localStorage key `zruv-intent`.
 * Visual adaptations are subtle, reversible, and driven by `data-intent` on <html>.
 */

export type Intent = "default" | "embedded" | "design" | "rf";

const STORAGE_KEY = "zruv-intent";
const INTENTS: Intent[] = ["default", "embedded", "design", "rf"];

function readIntent(): Intent {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Intent | null;
    return saved && INTENTS.includes(saved) ? saved : "default";
  } catch {
    return "default";
  }
}

function applyIntent(next: Intent, persist = true) {
  const normalized: Intent = INTENTS.includes(next) ? next : "default";
  document.documentElement.setAttribute("data-intent", normalized);

  const label = document.getElementById("intent-active-label");
  if (label) label.textContent = normalized.toUpperCase();

  if (persist) {
    try {
      if (normalized === "default") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      /* storage unavailable */
    }
  }

  document.dispatchEvent(
    new CustomEvent<Intent>("zruv:intent", { detail: normalized })
  );
}

function boot() {
  applyIntent(readIntent(), false);

  // Explicit reset pill / command-bar / terminal control
  document.querySelectorAll<HTMLElement>("[data-intent-reset]").forEach((btn) => {
    btn.addEventListener("click", () => applyIntent("default"));
  });

  document.addEventListener("zruv:set-intent", (e) => {
    const detail = (e as CustomEvent<Intent>).detail;
    applyIntent(detail || "default");
  });
  document.addEventListener("zruv:reset-intent", () => applyIntent("default"));

  // Declarative intent triggers on natural interactions
  document.querySelectorAll<HTMLElement>("[data-intent-trigger]").forEach((el) => {
    const intent = el.dataset.intentTrigger as Intent | undefined;
    if (!intent || !INTENTS.includes(intent) || intent === "default") return;
    el.addEventListener("click", (e) => {
      // Deepest declarative trigger wins (e.g. a design tag inside a card)
      const innermost = (e.target as Element | null)?.closest<HTMLElement>("[data-intent-trigger]");
      if (innermost && innermost !== el) return;
      applyIntent(intent);
    });
  });

  // Theme switches signal design interest (only user-driven events)
  document.querySelectorAll<HTMLElement>("[data-theme-btn]").forEach((btn) => {
    btn.addEventListener("click", () => applyIntent("design"));
  });
  document.addEventListener("zruv:set-theme", () => applyIntent("design"));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
