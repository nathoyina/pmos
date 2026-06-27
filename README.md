# PM Learning OS

A calm, local-first **learning cockpit for becoming a stronger product manager**. It's
"Duolingo plus a case-study notebook" for product management — built for deliberate
practice, reflection, and judgment over time. Not a roadmap or ticket tool.

Everything is stored **locally in your browser** (via `localStorage`). No account, no server,
no tracking. Back up or move your data anytime with JSON export/import.

## Features

- **Dashboard** — today's focus, practice streak, suggested drills, recent reflections, skill progress, and a weekly-review nudge. Opens first (no landing page).
- **Skill Map** — the 10 core PM skill areas, each with status (learning / practicing / confident / needs review), confidence, private notes, practice history, and suggested exercises.
- **Practice Drills** — a library of reusable PM exercises (onboarding critique, teardown, success metrics, RICE, A/B test, PRD outline, growth-loop analysis, and more). Start any drill in **one click**, write your analysis, and complete it.
- **Case Study Journal** — capture teardowns, UX critiques, metric analyses, and strategy memos with quick templates. Fields: product, question, observation, insight, recommendation, what I learned. Tag by skill + confidence.
- **Prompt Library** — curated PM thinking prompts by category, plus your own custom prompts. Copy and mark as practiced.
- **Learning Log** — daily/weekly notes: what you practiced, what clicked, what confused you, what to revisit. Link entries to skills and drills.
- **Portfolio** — feature your best case studies in a clean reading view. Export to **Markdown** or **JSON**.
- **Weekly Review** — a summary of the week, strongest/weakest areas, a suggested plan for next week, and reflection prompts.

### Progress is earned, not gamified

Skill momentum is **derived from real activity** — completed drills, case studies, and
reflections — with diminishing returns. There are no arbitrary points or childish badges.
The app's job is to help you answer one question: _"What PM skill should I practice next?"_

## Tech stack

- React 19 + TypeScript + Vite
- Zustand (with `persist` middleware) for local-first state in `localStorage`
- React Router (hash routing, so it works from any static host or `file://`)
- Hand-written CSS design system with light/dark themes — no UI framework

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run lint     # run oxlint
```

Then open the printed local URL (default http://localhost:5173).

## Data & backup

Use **Data & backup** in the sidebar to export a full JSON snapshot, import a previous one,
or reset to the seeded sample library. The Portfolio screen can also export selected work to
Markdown or JSON.

## Project structure

```
src/
  components/      layout, modal, drill runner, shared UI bits
  pages/           the 8 main screens
  store/           zustand store, seed data, skill/drill/prompt catalogs
  lib/             date helpers, derived progress, export/import
  types.ts         the data model
  index.css        design system (light + dark themes)
```
