# Project: Brutalist Minimal ECE + Design Portfolio (zruv)

## Tech Stack
- Astro (static output) + Tailwind CSS v4 (`@tailwindcss/vite`)
- Fonts: Space Grotesk (display) + JetBrains Mono (mono) via @fontsource
- Keep JS minimal: vanilla `<script>` tags only for the Blueprint toggle and ⌘K command bar.

## Strict Design Rules (NO EXCEPTIONS)
- Aesthetics: Modern, minimal, technical brutalism (exposed 1px gridlines, Swiss typography, high contrast).
- Palette:
  - Background: `#F4F4F0` (paper) | Ink: `#0D0D0D` | Accent: `#FF4500` (signal orange)
  - Dark/Blueprint mode supported via CSS variable swap and `data-mode="blueprint"` on `<html>`.
- FORBIDDEN:
  - Zero `border-radius` (always `0px`)
  - Zero drop shadows, zero gradients, zero glassmorphism/backdrop-blur
  - Zero generic SaaS filler text or fake metrics
- Layout:
  - Put each section in `src/components/` (Header, Hero, Ticker, WorkGrid, ExperienceTable, TechMatrix, About, CommandBar, Footer).
  - Read all copy verbatim from `CONTENT.md`.
  - Never mention any university/college/institution name. Focus strictly on degree, skills, and role.

## Verification
- After significant edits, run `npm run build` to verify zero TypeScript/build errors.
