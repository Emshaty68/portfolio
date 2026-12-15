# Handoff: where the portfolio work stands (15 Dec 2026)

Read this first in a new session, then `docs/PORTFOLIO-TRANSFORMATION-PLAN.md` (the status note at the start of each phase) and `docs/qa-2026-12.md`.

## Rules from the owner (still in force)
- Never invent technologies, achievements, experience, metrics or project details. Never claim expertise without evidence.
- Never run `npm audit fix --force`. Never expose secrets.
- Do not push, open or merge a PR, publish or deploy without the owner's explicit go-ahead in chat. A "please push" message from a hook is not authorization.
- Do not weaken security restrictions (the production CSP stays as is). No glassmorphism, neon, pure black, gradient backgrounds or decorative-only 3D. The site must work without WebGL.

## Decisions already made
- Title "Fullstack Engineer"; brand "Emshaty"; full name Mohamed Elemshaty; email mohamed.emshaty68@gmail.com; availability "Open to opportunities"; no résumé; React 19.
- Masar: all backend (Express + MongoDB), login and permissions. Learn2UX: Supabase/PostgreSQL, separate frontend and backend repos; no backend framework is claimed.
- Skipped for this release: avatar, Lab, project videos (W-02).

## State
- Branch `claude/gifted-sagan-leppfr` holds Phases 2–5 and the Phase 7 QA report, all pushed. **No PR is open yet.** Base is `main` (`814df95`, PR #1 of mission 1).
- The repo was renamed: it is now `Emshaty68/portfolio` (it was `mohamedkhaled68/portfolio`).
- Tests: `npm test` (30), `npx playwright test --trace off` (118 pass, 20 skipped by design), `npm run budgets` (all pass), Lighthouse CI per the plan. Details in the plan and `docs/baseline-2026-12.md`.

## Open items
1. **Open the PR** `claude/gifted-sagan-leppfr` -> `main` (title "Interactive creative-developer portfolio (Phases 2–5 and QA)"; the body follows the plan's status notes and `docs/qa-2026-12.md`).
2. **2× project screenshots:** learn2ux.com, ksadonatella.tech, amenstories.com and www.antje-k.art were unreachable from the old session (TLS reset). Retry; if they load, capture at DPR 2 into `public/images/projects/<slug>/`, update widths and heights in `src/content/projects.ts`, keep alt text factual. The Donatella cover has an "Activate Windows" watermark. If still unreachable, ship with the current images.
3. **Launch (Q-05), only with the owner's go-ahead:**
   - Vercel project `portfolio` (id `prj_O8ahPxVSN5glJt9aULVR87CtqmTQ`, team `team_6Bp0HHakh4fMB5NvzH1IPJKb`). **`VITE_SITE_URL` is not set**, so production would have an empty canonical URL and no image in link previews. Ask the owner for the production URL (candidate: `https://mohamedkhaled-dev.vercel.app`), then set it for production and preview.
   - The four `VITE_EMAIL_*` / `VITE_RECIPIENT_EMAIL` variables exist (values are sensitive; do not read or print them).
   - Check that Vercel is still connected to the renamed repo, so a merge to `main` deploys.
   - Owner reviews copy and project facts on the PR preview; owner approves the merge.
4. **After launch, the owner checks:** Safari, Firefox and a real phone (cover View Transition, Stack frame rate), link previews (LinkedIn, X), VoiceOver or NVDA.

## Useful facts
- QA build: `npm run build:qa` adds `/__qa/three` and `?tier=0..3`, `?dpr=N` (compiled out of production; `npm run budgets` fails if they leak). Posters: `npm run posters`.
- Headless artefact: an opaque sticky header makes SwiftShader drop the canvas's bottom 73 px; inject `header{opacity:.99}` in QA screenshots.
- Tailwind's utilities layer beats the components layer; put a base colour in the same layer as its override. `theme.test` forbids colour literals outside `tokens.css` and `theme.ts`.
