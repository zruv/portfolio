/**
 * ZRUV-001 accessibility controls: high-contrast mode, simplified reading mode,
 * keyboard drawer handling, and active navigation state.
 */

const CONTRAST_KEY = "zruv-contrast";
const READING_KEY = "zruv-reading";

function setContrast(high: boolean, persist = true) {
  const root = document.documentElement;
  root.setAttribute("data-contrast", high ? "high" : "normal");
  if (persist) {
    try {
      localStorage.setItem(CONTRAST_KEY, high ? "high" : "normal");
    } catch {
      /* storage unavailable */
    }
  }
  document.querySelectorAll<HTMLElement>("[data-contrast-btn]").forEach((btn) => {
    btn.classList.toggle("is-active", high);
    btn.setAttribute("aria-pressed", high ? "true" : "false");
  });
  const label = document.getElementById("hc-active-label");
  if (label) label.textContent = high ? "ON" : "OFF";
}

function setReading(on: boolean, persist = true) {
  const root = document.documentElement;
  root.setAttribute("data-reading", on ? "on" : "off");
  if (persist) {
    try {
      localStorage.setItem(READING_KEY, on ? "on" : "off");
    } catch {
      /* storage unavailable */
    }
  }
  document.querySelectorAll<HTMLElement>("[data-reading-btn]").forEach((btn) => {
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const label = document.getElementById("read-active-label");
  if (label) label.textContent = on ? "ON" : "OFF";

  // Reading mode always disables heavy motion (hard stop via motion.ts).
  if (on && root.getAttribute("data-motion") !== "off") {
    document.dispatchEvent(new CustomEvent<boolean>("zruv:set-motion", { detail: false }));
  }
}

function initDrawer() {
  const drawer = document.querySelector<HTMLDetailsElement>("[data-a11y-drawer]");
  const summary = drawer?.querySelector<HTMLElement>("summary");
  if (!drawer || !summary) return;

  const syncExpanded = () => summary.setAttribute("aria-expanded", drawer.open ? "true" : "false");
  syncExpanded();
  drawer.addEventListener("toggle", syncExpanded);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.open) {
      e.preventDefault();
      drawer.open = false;
      syncExpanded();
      summary.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (drawer.open && !drawer.contains(e.target as Node)) {
      drawer.open = false;
      syncExpanded();
    }
  });

  // Keep the drawer open only while focus is inside it
  drawer.addEventListener("focusout", (e) => {
    if (!drawer.open) return;
    const next = (e as FocusEvent).relatedTarget as Node | null;
    if (next && !drawer.contains(next)) {
      drawer.open = false;
      syncExpanded();
    }
  });
}

function initDetailsExpanded() {
  document.querySelectorAll<HTMLDetailsElement>(".work-card").forEach((card) => {
    const summary = card.querySelector<HTMLElement>("summary");
    if (!summary) return;
    const sync = () => summary.setAttribute("aria-expanded", card.open ? "true" : "false");
    sync();
    card.addEventListener("toggle", sync);
  });
}

function initCurrentNav() {
  const zoneLinks = Array.from(document.querySelectorAll<HTMLElement>("[data-zone-link]"));
  const navLinks = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-link]"));
  if (!zoneLinks.length && !navLinks.length) return;

  const linkForZone = (zone: string) =>
    Array.from(document.querySelectorAll<HTMLElement>("[data-zone-link], [data-nav-link]")).filter(
      (el) =>
        el.dataset.zoneLink === zone ||
        el.getAttribute("href") === `#zone-${zone}`
    );

  const setActiveZone = (zone: string) => {
    document
      .querySelectorAll<HTMLElement>("[data-zone-link], [data-nav-link]")
      .forEach((el) => el.removeAttribute("aria-current"));
    linkForZone(zone).forEach((el) => el.setAttribute("aria-current", "location"));
  };

  const dividers = Array.from(document.querySelectorAll<HTMLElement>(".zone-divider[id^='zone-']"));
  if (!dividers.length || typeof IntersectionObserver === "undefined") return;

  setActiveZone("01");
  const visible = new Map<string, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const zone = (entry.target as HTMLElement).id.replace("zone-", "");
        if (entry.isIntersecting) visible.set(zone, entry.boundingClientRect.top);
        else visible.delete(zone);
      }
      if (visible.size === 0) return;
      const nearest = Array.from(visible.entries()).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0];
      setActiveZone(nearest[0]);
    },
    { rootMargin: "-96px 0px -55% 0px", threshold: 0 }
  );
  dividers.forEach((el) => observer.observe(el));
}

function boot() {
  let savedContrast = "normal";
  let savedReading = "off";
  try {
    savedContrast = localStorage.getItem(CONTRAST_KEY) || "normal";
    savedReading = localStorage.getItem(READING_KEY) || "off";
  } catch {
    /* storage unavailable */
  }

  setContrast(savedContrast === "high", false);
  setReading(savedReading === "on", false);

  document.querySelectorAll<HTMLElement>("[data-contrast-btn]").forEach((btn) => {
    btn.addEventListener("click", () =>
      setContrast(document.documentElement.getAttribute("data-contrast") !== "high")
    );
  });
  document.querySelectorAll<HTMLElement>("[data-reading-btn]").forEach((btn) => {
    btn.addEventListener("click", () =>
      setReading(document.documentElement.getAttribute("data-reading") !== "on")
    );
  });

  document.addEventListener("zruv:set-contrast", (e) => {
    const detail = (e as CustomEvent<boolean>).detail;
    if (typeof detail === "boolean") setContrast(detail);
  });
  document.addEventListener("zruv:set-reading", (e) => {
    const detail = (e as CustomEvent<boolean>).detail;
    if (typeof detail === "boolean") setReading(detail);
  });

  // Reading mode enforces static presentation even if FX is explicitly re-enabled
  document.addEventListener("zruv:motion", (e) => {
    if (
      document.documentElement.getAttribute("data-reading") === "on" &&
      (e as CustomEvent<boolean>).detail === true
    ) {
      document.dispatchEvent(new CustomEvent<boolean>("zruv:set-motion", { detail: false }));
    }
  });

  initDrawer();
  initDetailsExpanded();
  initCurrentNav();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
