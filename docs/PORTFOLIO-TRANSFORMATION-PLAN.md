# Portfolio Transformation Plan

**Status:** approved with changes on 15 December 2026 (§0). Phases 0 and 1 are done; the art direction was approved as proposed. Phases 2 (Foundations), 3 (Content and structure), 4 (Hero and How I build, 3D) and 5 (Work and case studies, except the new captures and the optional video loops) are done on branch `claude/gifted-sagan-leppfr`; see the status notes at the start of each phase in §9.
**Prepared:** 14 December 2026, against `main` at `814df95`.
**Scope of this document:** investigation and planning only. No application code, dependencies or production assets were changed to produce it.

Conventions used throughout:

- **Fact:** verified in the repository, by measurement, or from a cited source.
- **Assumption:** believed true but not verified; each one names how to verify it.
- **Recommendation:** my proposal, with the reasoning.

---

## Contents

0. [Decisions (recorded 15 December 2026)](#0-decisions-recorded-15-december-2026)
1. [Current state audit](#1-current-state-audit)
2. [Creative direction](#2-creative-direction)
3. [Information architecture](#3-information-architecture)
4. [Technical architecture](#4-technical-architecture)
5. [Tool and dependency evaluation](#5-tool-and-dependency-evaluation)
6. [3D production pipeline](#6-3d-production-pipeline)
7. [Visual asset requirements](#7-visual-asset-requirements)
8. [Implementation phases](#8-implementation-phases)
9. [Task breakdown](#9-task-breakdown)
10. [Testing and quality assurance](#10-testing-and-quality-assurance)
11. [Risks and trade-offs](#11-risks-and-trade-offs)
12. [Definition of done](#12-definition-of-done)
13. [Sources](#13-sources)

---

## 0. Decisions (recorded 15 December 2026)

The decisions below are final. They come from your written response of 15 December 2026, and every section after this one has been updated to match.

| # | Decision | Outcome |
|---|---|---|
| D1 | Professional title | **Fullstack Engineer.** Used in the hero, meta tags, OG image and JSON-LD. The backend evidence (Masar: Express.js, MongoDB) stays in the project and capabilities content. |
| D2 | Avatar style | Sculptural in principle, but **the avatar is deferred entirely** (see "Scope changes" below). |
| D3 | Avatar method budget | **Cancelled.** No paid tool and no spikes for now. |
| D4 | React 18 → 19 | **Approved**, as the isolated task F-01 before any 3D work. |
| D5 | Lab / experiments | **Deferred** until at least 3 real experiments exist. |

**Brand and content:**

| Item | Outcome |
|---|---|
| Brand | **Emshaty** is the brand: header wordmark, `<title>`, OG image, favicon. The full name **Mohamed Elemshaty** appears in About and in JSON-LD (`Person.name`, with `alternateName: "Emshaty"`). |
| Hero | **Emshaty** set large, with **Fullstack Engineer** beneath it. |
| Hero actions | **Selected work**, **How I build**, **Contact**. |
| Public email | `mohamed.emshaty68@gmail.com`, shown in Contact. |
| Links | LinkedIn, GitHub and X are all active and kept. |
| Availability | "Open to opportunities" until you change it. |
| Résumé / CV | **Removed from the site entirely.** No header button, no section, no PDF, no FlowCV link. |

**Scope changes:**

- **Avatar (former Phase 6):** deferred. Tasks 3D-01 to 3D-08 and F-06 (GLB pipeline) are deferred. About is built with the existing 2D portrait plus light CSS effects (theme-aware lighting, light sweep, subtle parallax) and is complete without 3D. §6.2 stays as reference for if the avatar is resumed.
- **WebGL Stack:** in scope as planned. It is procedural in code, with no model files. Tasks F-05, H-01, H-02 and H-03 stay.
- **Knock-on simplification:** with no GLB files, the site needs no KTX2 or Meshopt decoders, so the CSP needs **no** `'wasm-unsafe-eval'` and no blob workers (§4.7).

**Still open.** These don't block Phases 1–2 and are needed in Phase 3 (C-02):

- Your backend responsibilities on Masar and Learn2UX.
- Any login or permissions work.
- Where you used Supabase or PostgreSQL.
- Projects you're building now.

---

## 1. Current state audit

### 1.1 What exists (facts)

| Area | Current state |
|---|---|
| Framework | Vite 6.4 single-page app, React 18.3, React Router 7.18 (library mode, `createBrowserRouter`), TypeScript 5.9 strict. |
| Styling | Tailwind CSS 4.3 through `@tailwindcss/vite`. Design tokens are in `@theme` in `src/index.css`, with a small set of type-scale component classes (`t-display`, `t-h1`…`t-micro`). |
| Typography | Mona Sans Variable, self-hosted (`@fontsource-variable`), using its width axis for headlines. Font files total 148 KB across three subsets. |
| Colour | Light only: paper `#f4f5f1`, graphite ink `#17191c`, one cobalt accent `#2a44c9`. There is no dark theme and no theme switch. |
| Routes | `/`, `/projects`, `/projects/:slug`, a 404 page, and `/about` and `/contact` redirecting to sections on the home page. |
| Home sections | Hero → Selected work → Capabilities → About + Experience → Résumé → Contact. |
| Content model | Typed, data-driven: `src/content/{site,projects,experience,capabilities,types}.ts`. A project is one array entry plus images. Projects carry `layers` (interface, state, api, data, auth, delivery), which drive the `LayerStrip` component. |
| Projects | 5, all live client work: Masar (full stack), Learn2UX, Donatella, Amen, Antje-K Art. Two are featured. |
| Assets | 13 project screenshots as WebP (376 KB total), a portrait (72 KB), a favicon, and `og-image.png` (1200×630). |
| Motion | One CSS load sequence in the hero (`rise`, `draw`, `appear`), plus hover transitions. `prefers-reduced-motion` is respected globally. There is no animation library. |
| 3D | None. |
| SEO | `build/static-pages.ts` writes per-route HTML with its own title, description, canonical and OG tags, plus `robots.txt` and `sitemap.xml`. The page *content* is still rendered client-side: `index.html` ships an empty `#root`. |
| Security | `vercel.json` sets a strict CSP (`script-src 'self'`, no inline scripts, no `wasm-unsafe-eval`) and other headers. The malware that was on `main` was removed in PR #1. |
| Quality gates | `npm test` runs 11 content tests on Node's test runner. The build type-checks. An axe scan found 0 violations on all 7 routes in December 2026. There is no CI workflow in the repository; Vercel builds the preview deployments. |
| Bundle | Initial JS 92 KB gz (286 KB raw), CSS 7 KB gz, plus a 1.5 KB gz chunk that loads only when the contact form is used. |
| Size | About 2,050 lines of TS/TSX across 12 components, 7 sections and 4 pages. |
| Git | Clean working tree. This branch is level with `main`. |

### 1.2 What works and should be preserved

- **The content model and the "one entry per project" workflow.** It is the most valuable engineering in the repository. Every new visual layer must read from it, not hard-code content.
- **Build-time per-route meta (`static-pages.ts`), tests, CSP, accessibility baseline.** These are the professional floor. The 3D work must not lower it.
- **The layer motif** (interface → state → API → data → deploy). It is the site's one original idea: a visual language that describes how the work is built. The new direction builds on it rather than discarding it.
- **Content accuracy rules.** Every claim traces to a source. The richer visuals must not tempt us into marketing copy.
- **Mona Sans**, whose width axis is expressive enough to keep as the backbone of the typography.

### 1.3 What feels generic or under-powered

- **Single light theme of paper and graphite.** It is tasteful, but it is the default look of many engineer portfolios, and nothing about it is memorable after closing the tab.
- **Type-only hero.** It is strong typographically, but there is no image or object, and nothing on the first screen that only this person could have made.
- **Alternating image-and-text project blocks.** This is a widespread pattern. The screenshots sit in identical grey frames, so five quite different products look alike.
- **Capabilities is a text list.** The layer idea is buried in a list instead of being shown.
- **Little motion.** There is one load sequence and no transitions between pages or into case studies.
- **The About section** is a standard photo plus paragraphs.
- **Content is client-rendered.** On a slow phone the hero headline (the likely Largest Contentful Paint element) waits for 92 KB of JS. Adding 3D on top of this without fixing it would hurt Core Web Vitals.

### 1.4 Constraints discovered

- **React 18.3** limits us to the previous 3D library majors unless we upgrade (D4).
- **The CSP** blocks inline scripts, which affects a pre-paint theme script; this is solved with an external file (task F-07). With the avatar deferred there are no GLB files, so the WebAssembly decoders that would have needed a CSP change are no longer required.
- **No CI** in the repository. Performance and visual budgets need a home (task Q-01).

---

## 2. Creative direction

### 2.1 Directions explored

**A. "Instrument."** The site as a precision instrument: a graphite chassis, fine rules, tabular metadata, and 3D rendered as machined parts.
- *For:* a direct extension of the current layer motif; credible for an engineer.
- *Against:* drifts towards dashboard UI, which the brief rules out. Cold, and the theme switch has no narrative.

**B. "Night Editorial."** A print magazine at night: oversized serif headlines, cinematic photography, 3D used sparingly as sculpture.
- *For:* expressive and art-directed; strong typography.
- *Against:* it is driven by photography and copy, and we have neither in volume. Without real editorial content it reads as a template. The 3D feels bolted on.

**C. "Gallery."** Projects as lit objects in a navigable 3D space, with the camera moving through rooms on scroll.
- *For:* spectacular, and the most "experience"-like.
- *Against:* the most expensive (GPU, mobile, accessibility, SEO). Recruiters have to "play" to find the work, and every section becomes 3D, which the brief warns against.

### 2.2 Recommendation: **"Studio Hours"**, a synthesis

One physical idea carries the whole identity: **the site is a studio, and the theme switch changes the light in it.**

- **Dark (default), "after hours":** a graphite studio lit by a single warm key light, with deep shadows, satin materials and rim light on edges. You work here at night.
- **Light, "daylight":** the same studio and the same objects, now under soft, cool, diffuse daylight. Materials read as matte ceramic and paper, shadows soften and spread, and the palette opens up.

Switching theme is not a colour inversion: it is **turning the lights on**. The objects stay; the lighting and materials change. (If the avatar is resumed later, the same idea explains its glasses: sunglasses after hours, prescription glasses in daylight.)

It keeps A's precision (the layer motif, rules, metadata) and B's editorial typography and compositions. It takes C's idea of physical light and objects but confines real-time 3D to **one object that earns its cost**: the hero Stack, which reappears as the diagram in How I build.

### 2.3 Art direction principles

1. **One light, always.** Every 3D scene and most decorative CSS effects behave as if lit by one key light, which follows the cursor in the hero. This one consistent rule is what makes the site feel art-directed rather than assembled.
2. **Objects describe the work.** The hero object is the application stack (§2.8), not a floating abstract blob. If an element can't explain what it represents, it's cut.
3. **Editorial pacing.** Each section has its own composition: no two adjacent sections share a grid. Content density alternates (dense list, quiet statement, image-led spread).
4. **Real work at real size.** Project imagery is large, legible and in motion where there's a real flow to show. No decorative mockup devices (floating phones, tilted laptops).
5. **Restraint as a feature.** Most of the page is still type, rules and space. The 3D is rare enough to be noticed.

### 2.3a Brand

- **Wordmark: "Emshaty"**, set in Mona Sans at a wide stretch (about 118%), semibold, slightly tightened tracking. The same wordmark is used for the header, the favicon (an "E" monogram cut from the wordmark), the OG image and the hero.
- **Full name** "Mohamed Elemshaty" appears in About and in structured data. It doesn't compete with the wordmark.
- **Title line:** "Fullstack Engineer", set in Monaspace beneath the wordmark in the hero, so the role reads as a precise label rather than a slogan.

### 2.4 Colour system

Colours are defined as semantic tokens with one value per theme. **Confirmed in AD-03 (15 Dec 2026):** the values below are final, live in `src/theme/tokens.css` (prepared, not yet wired) and pass `node scripts/check-contrast.mjs`. The full contrast table is in `docs/art-direction/README.md`.

| Token | Dark ("after hours") | Light ("daylight") | Use |
|---|---|---|---|
| `bg` | `#101113`, a warm graphite (not black) | `#F1F0EB`, a warm paper | Page |
| `bg-raised` | `#16181B` | `#E8E7E1` | Bands, project plates |
| `surface` | `#1C1F23` | `#FFFFFF` | Inputs, cards that need lift |
| `ink` | `#ECEAE3` | `#16181B` | Primary text |
| `ink-2` | `#A9A8A1` | `#4A4E55` | Secondary text |
| `ink-3` | `#83827D` | `#62666D` | Metadata (≥ 4.6:1 on `bg` and `bg-raised`; the starting values failed on `bg-raised`) |
| `rule` | `#2A2D31` | `#D6D5CE` | Decorative hairlines only, never a control boundary |
| `control` | `#6C6B67` | `#7F8287` | Input borders, switch track (≥ 3:1, added in AD-03) |
| `accent` | `#E9B872`, tungsten | `#2A44C9`, cobalt (kept from the current site) | Links, focus, the key light |
| `accent-ink` | `#F3CC93` | `#1E33A0` | Accent on hover or pressed |
| `on-accent` | `#101113` | `#FFFFFF` | Text on accent fills (added in AD-03) |
| `danger`, `success` | `#F2958A`, `#8FD1A8` | `#A3261C`, `#1D6B45` | Form states (dark values added in AD-03) |

Rationale:

- The accent is the colour of the light in each theme, warm tungsten at night and cobalt ink by day, so the accent itself tells the story.
- There is no neon and no gradient backgrounds. Depth comes from light falloff in the 3D and a single, very low-contrast vignette in dark mode, not from colour gradients.
- Pure black is avoided everywhere; the darkest value is `#101113`.

### 2.5 Typography

| Role | Typeface | Licence | Notes |
|---|---|---|---|
| Display and UI | **Mona Sans Variable** (kept) | OFL, self-hosted | Width axis 112–125% for headlines, 100% for text. Continuity with the current site. |
| Editorial accent | **Instrument Serif** (regular and italic) | OFL, free | Used sparingly: one word or phrase per section heading, pull quotes, project titles on case-study covers. Gives the editorial voice without a second sans. |
| Metadata and code | **Monaspace Neon** | OFL, free | GitHub's monospace, designed to sit beside Mona Sans. Used for indices, dates, stack lists and layer labels. |

- **Budget:** the added families stay within about 70 KB woff2, Latin subset only, loaded with `font-display: swap` and the display face preloaded. Verify actual file sizes in AD-04.
- **Scale:** keep the current fluid 1.25 ratio and add a larger editorial display size (about 16–18 vw) used once per page.

### 2.6 Layout principles

- 12-column grid with deliberate asymmetry: content blocks start at columns 1, 4 or 7, and rarely span all 12.
- Large-scale type is allowed to bleed off the edge once per page (hero, case-study cover).
- Hairline rules and indices in Monaspace (`01 / 05`) are the shared structural language from the current site.
- Every section has a distinct composition (§3.2) so the page does not become a stack of identical bands.
- Mobile is composed separately, not just stacked: the hero object sits behind the headline instead of beside it, and lists become full-bleed plates.

### 2.7 Motion language

| Principle | Rule |
|---|---|
| Physical | Motion behaves like objects and light, with easing out (quint or expo) and no bounce. Entrances are 400–900 ms. Nothing loops except slow idle rotation in 3D. |
| Meaningful | Scroll-linked motion only where it explains something: the stack separating into layers, and a project cover expanding into its case study. Elsewhere, at most a single reveal per section. |
| Typographic | Headlines reveal by line (masked rise) using SplitText. Body text never animates per word. |
| Continuity | Page transitions use the View Transitions API: the project cover morphs into the case-study header. Where unsupported, pages change instantly. |
| Respectful | `prefers-reduced-motion: reduce` turns off scroll choreography, idle rotation, smooth scroll and parallax. Content appears instantly and 3D renders one static frame. |

### 2.8 3D visual language

- **Hero object: "The Stack."** Five thin, precisely bevelled slabs stacked into one monolith, each slab a layer of a web application (Interface, State, API, Data, Deploy), with labels set in Monaspace on the slab edges.
  - It is built procedurally in code (rounded boxes), so there is no model download.
  - At rest it is a quiet object. The cursor moves the key light across it; on touch devices the light follows device tilt, if permitted, otherwise a slow drift.
  - On scroll into Capabilities, the slabs separate into an exploded view aligned with the capability rows, so the hero object becomes the section's diagram.
- **Materials:**
  - Dark: satin anodised graphite with a warm rim light; a fine emissive line on each slab edge in the accent colour, like light catching a chamfer.
  - Light: matte ceramic with soft contact shadows and no emissive edge.
  - Both themes come from one material whose parameters (roughness, colour, emissive, environment intensity) animate when the theme changes.
- **Lighting:** procedural environment (drei `Lightformer`s, no HDR download), one key light and one fill. Contact shadows are baked or `ContactShadows`, with no real-time shadow maps on mobile.
- **Avatar:** deferred (§0). About uses the 2D portrait with CSS lighting that follows the theme: a warm, low key light from the side in dark mode and soft daylight in light mode, plus a light sweep on hover and a subtle parallax that is turned off under reduced motion.
- **Everything else** (project hover light sweeps, grain, vignette) is CSS or SVG, not WebGL.

### 2.9 Theme behaviour

- Dark is the default for first-time visitors; the brief asks for it regardless of OS setting.
- The choice persists in `localStorage`, and a pre-paint script sets `data-theme` on `<html>`, so there is no flash.
- The toggle is a labelled button (`aria-pressed`) in the header, drawn as a small light switch.
- The transition is a View Transition **circular reveal from the switch**, like light spreading from a lamp. 3D materials interpolate over the same 600 ms. Without View Transitions support, the swap happens instantly.
- **Theme-specific assets:**
  - 3D materials and lighting (the Stack).
  - CSS lighting treatment of the About portrait.
  - OG image variants (dark is used for link previews).
  - Favicon via SVG `prefers-color-scheme`.
  - Fallback poster images of the Stack in both themes.
  - Optionally a second portrait photo shot in evening light.

---

## 3. Information architecture

### 3.1 Evaluation of the suggested sections

| Suggested | Verdict | Reason |
|---|---|---|
| Hero | Keep | First screen: identity, title, one statement, three actions, the Stack. |
| Selected Projects | Keep, renamed **Work** | The core of the site. |
| Project Case Studies | Keep, as `/work/:slug` pages | Already data-driven; gets a new layout and the cover transition. |
| About Me | Keep, merged with **Experience** | Experience is three entries and belongs beside the bio. A separate section would be thin. |
| Technical Skills | Merge into **How I build** | A skills list is the generic part; the layers diagram is the differentiated version. |
| Professional Experience | Merge into About | As above. |
| Experiments / Playground | Defer (D5) | No real experiments exist yet. |
| Contact | Keep, as the finale | The résumé is removed from the site (§0), so Contact is the one closing action. |

### 3.2 Proposed structure

```
/                       Home
  01 Hero               headline + title + actions + The Stack (3D)
  02 Work               3 featured case-study plates + index list of the rest
  03 How I build        layers diagram (The Stack, exploded) + capabilities per layer
  04 About              statement, bio, portrait (2D, theme-lit), experience timeline
  05 Contact            availability, email, social
/work                   Full project index (filter by type), replaces /projects
/work/:slug             Case study
/lab                    Later (D5)
```

- **Route rename:** `/projects` → `/work`, with permanent redirects from the old URLs in both `vercel.json` and the router. The live URLs have been public since December, so the redirects are not optional.
- **Recruiter fast path:**
  - The header shows the Emshaty wordmark, the section links, and the theme switch.
  - The hero's three actions are Selected work, How I build, Contact.
  - All content is in HTML (§4.6), readable with WebGL off.
  - The case-study meta block (role, stack, timeline, links) sits above the fold of every case study.

### 3.3 Section compositions (to avoid uniformity)

| Section | Composition |
|---|---|
| Hero | Full-viewport. **Emshaty** at editorial scale across columns 1–9, **Fullstack Engineer** beneath it in Monaspace, then one statement line. The Stack sits on the right two-fifths on desktop and behind the type at 35% scale on mobile. The three actions sit on a hairline baseline. |
| Work | "Light table": each featured project is a large plate (screenshot or muted video loop) with a light sweep on hover, plus a Monaspace index and the layer strip. The remaining projects are a dense typographic index (rows), deliberately the opposite density. |
| How I build | Sticky split: the exploded Stack pinned on the left, layer rows scrolling on the right. The active layer lights up on the object. |
| About | Editorial spread: a large Instrument Serif statement, then the bio column with the theme-lit portrait set into the text column, then the experience timeline. |
| Contact | Quiet finale: the email address `mohamed.emshaty68@gmail.com` as the dominant typographic object, availability, and social links. The footer is minimal. |
| Case study | Cover with the project title in Instrument Serif at display scale and the morphing cover image, then a meta block, narrative sections (only those with evidence), a gallery, and next project. |

---

## 4. Technical architecture

### 4.1 Principles

1. **Progressive enhancement:** HTML first, then CSS, then motion, then WebGL. Each layer is optional. With JS off, the site is readable; with WebGL off, it is complete.
2. **3D is a lazy island:** never in the initial bundle, never blocking Largest Contentful Paint, loaded only when capable, visible and idle.
3. **One canvas, many views:** a single WebGL context renders the Stack in both the hero and How I build through drei `<View>`, which avoids multiple contexts (and the memory and context-loss risk on iOS). An avatar view could be added later without a second context.
4. **Content drives visuals:** the Stack's labels come from `capabilities.ts`, and the work plates from `projects.ts`. Adding a project still means adding one entry.
5. **Keep the existing stack:** Vite, React Router library mode, Tailwind 4 and the static-pages plugin stay. No framework migration.

### 4.2 Proposed module layout

```
src/
  theme/            ThemeProvider, useTheme, theme toggle, token CSS (data-theme)
  motion/           gsap setup (registerPlugin once), useReveal, SplitText helpers,
                    reduced-motion gate, View Transition helpers
  three/            ← lazy chunk, never imported statically by sections
    Stage.tsx       single <Canvas> (fixed, pointer-events none) + drei <View.Port>
    capability.ts   WebGL2 detection, reduced motion, Save-Data, deviceMemory → tier
    materials.ts    theme-aware material params (dark/light), interpolation
    scenes/
      StackScene.tsx    procedural slabs, labels, scroll-driven explode
  components/
    ThreeSlot.tsx   placeholder that reserves layout, shows the poster image,
                    and mounts a <View> when the 3D tier allows it
public/
  theme-init.js             pre-paint theme script (external, so the CSP stays strict)
  images/3d/                poster renders: stack-{dark,light}.webp
```

### 4.3 Dependencies

| Package | Version line | Size impact (gz, approximate) | Why |
|---|---|---|---|
| `react`, `react-dom` | 18.3 → **19.x** | ~0 | Required by R3F 9 and drei 10, whose peer dependencies are `react ^19` (fact, npm registry). React Router 7 supports 19. |
| `three` | 0.187 (current) | ~150–170 KB in the lazy chunk, depending on imports | Renderer. **WebGLRenderer**, not WebGPU: see §5. |
| `@react-three/fiber` | 9.x | ~45 KB, lazy | Declarative scenes in React, sharing state with the theme and router. |
| `@react-three/drei` | 10.x, tree-shaken | ~20–40 KB, lazy, depending on helpers | `View`, `Lightformer`/`Environment`, `ContactShadows`, `PerformanceMonitor`, `AdaptiveDpr`, `RoundedBox`, `Text`. |
| `gsap` (+ `@gsap/react`) | 3.15 | ~25 KB core + ~12 KB ScrollTrigger + ~5 KB SplitText, initial or near-initial | Scroll choreography synced with 3D, SplitText line reveals, timelines. |

The pairing facts are from the npm registry on 14 Dec 2026:

- `@react-three/fiber@9` peers `react >=19 <19.4`.
- `@react-three/drei@10` peers `react ^19` and `@react-three/fiber ^9`.
- The React 18 alternatives are fiber 8.18.0 and drei 9.122.0.

**Recommendation:** upgrade React rather than pin to the old 3D majors, so future drei and R3F fixes keep arriving. The upgrade is a separate task (F-01) with its own verification, before any 3D code lands.

**Not added:** Lenis, Theatre.js, Spline runtime, postprocessing, physics, any UI kit. See §5 for the reasons.

### 4.4 Capability tiers

| Tier | Condition | Behaviour |
|---|---|---|
| **0 (static)** | No WebGL2, `prefers-reduced-data`/Save-Data, the `?static` URL flag, or a failed load | Poster images (per theme), CSS-only effects. No 3D download. |
| **1 (still)** | `prefers-reduced-motion: reduce` | 3D renders once per theme change; no idle rotation, no scroll-driven explode, no cursor light. |
| **2 (lite)** | Coarse pointer, or `deviceMemory ≤ 4`, or `PerformanceMonitor` reports a decline | DPR capped at 1.25, no contact shadows, `frameloop="demand"`. |
| **3 (full)** | Everything else | DPR up to 2, full materials. Renders only while a view is on screen. |

The tier is computed once, can be lowered at runtime by `PerformanceMonitor`, and is never raised mid-session.

### 4.5 Loading strategy

1. HTML (prerendered, §4.6) plus critical CSS and fonts paint the hero text: this is the Largest Contentful Paint.
2. The `ThreeSlot` placeholders show the theme's poster image at the final size, so there is no layout shift (CLS 0).
3. After the `load` event, on `requestIdleCallback` (with a timeout), and only if the tier is ≥ 1, `import('./three/Stage')` loads.
4. Hero scene: procedural, no fetch, so it appears as soon as the chunk evaluates, cross-fading over the poster.
5. On theme change, materials interpolate; nothing is refetched.
6. Offscreen views stop rendering. On route change the canvas persists, but scenes unmount and dispose their geometries and textures.

### 4.6 Rendering content into HTML (prerender)

- **Fact:** today `index.html` has an empty `#root`, so the hero text waits for the JS bundle.
- **Recommendation:** extend `build/static-pages.ts` to render each static route with `react-dom/server` (`renderToString` and a static router) into the HTML it already writes, then `hydrateRoot` on the client.
  - This improves Largest Contentful Paint and SEO and makes the no-JS experience real, before 3D adds weight.
  - The constraint is that components must render identically on server and client. Theme is applied via `data-theme` on `<html>` before hydration, and 3D is client-only by design.
  - It is task F-08. If it proves disproportionate, the fallback is a static inline hero shell in `index.html`.

### 4.7 Content Security Policy (task F-07)

The current CSP is `script-src 'self'`. With the avatar deferred, **no loosening is needed**:

- **Pre-paint theme script:** shipped as the external file `/theme-init.js`, loaded synchronously in `<head>`. It is same-origin, so `script-src 'self'` already allows it. No `'unsafe-inline'` and no hash.
- **Stack labels (drei `Text`, troika):** troika builds glyph SDFs in a Web Worker created from a Blob by default, which `worker-src`/`script-src 'self'` would block. Configure it with `useWorker: false`; five short labels are cheap on the main thread. The font file is fetched from `'self'`, which `connect-src` already allows.
- **No WebAssembly:** no GLB files means no KTX2 or Meshopt decoders, so no `'wasm-unsafe-eval'`.

Verify with the production CSP applied in Playwright, the same method as the December QA. If the avatar returns, §6 lists the two additions it would need (`'wasm-unsafe-eval'`, `worker-src 'self' blob:`).

### 4.8 Main technical challenges

| Challenge | Approach |
|---|---|
| Scroll-driven 3D in sync with DOM layout | GSAP ScrollTrigger drives a single progress value in a ref; the R3F `useFrame` reads it. No React re-renders per scroll frame. |
| One canvas behind normal DOM, with `View`s tracking slot elements | drei `View` with `track` refs; the canvas is `position: fixed`, `pointer-events: none`, `aria-hidden`. Pointer interaction is handled on the DOM slot. |
| iOS Safari WebGL memory and context loss | One context, no texture downloads (procedural), dispose on unmount, handle `webglcontextlost` by falling back to the poster. |
| Theme switch across DOM and 3D in sync | The theme lives in context; the 3D material animation and CSS transition share one 600 ms duration and easing. |
| View Transitions plus React Router | Wrap navigations in `document.startViewTransition` where supported; `view-transition-name` on the cover image and title. Same-document view transitions are Baseline (Firefox 144+). |
| Hydration mismatch with theme and tiers | Theme comes from the `<html>` attribute (set pre-paint), and tier logic runs only in effects; the server markup is tier-neutral (poster images). |
| 3D text under a strict CSP | troika `useWorker: false` (§4.7). |

---

## 5. Tool and dependency evaluation

Each tool is assessed against the brief's five questions: **use** (what it's for), **why** (why it fits), **cost**, **setup** (installation or account needed), and **complexity** (whether it adds unnecessary complexity).

### 5.1 Recommended (in scope)

**Three.js (WebGLRenderer)**
- **Use:** render the two 3D scenes.
- **Why:** industry standard, mature loaders and decoders, enormous ecosystem. WebGL2 is universally supported. WebGPURenderer is not chosen: its own manual says it is still improving release by release, and forum benchmarks report slower first-frame times on r183. WebGL has no compatibility downside for two small scenes.
- **Cost:** free (MIT).
- **Setup:** npm only.
- **Complexity:** lazy-loaded and confined to `src/three/`.

**React Three Fiber 9 + drei 10**
- **Use:** declarative scenes, `View` (one canvas, many views), procedural environment, rounded geometry, SDF text, performance helpers.
- **Why:** the app is React. R3F lets scenes read the theme context and router directly, and drei removes a lot of hand-written boilerplate (View, PerformanceMonitor, Lightformer).
- **Cost:** free (MIT).
- **Setup:** npm only. Requires React 19 (D4).
- **Complexity:** moderate. It is justified only because there are two scenes sharing a canvas. For a single static object, plain Three.js would be the leaner choice.

**GSAP 3.15 (ScrollTrigger, SplitText)**
- **Use:** scroll choreography (Stack explode, sticky How I build), SplitText headline reveals, timelines.
- **Why:** robust scroll pinning and syncing with non-DOM targets (3D). CSS scroll-driven animations are not yet consistent across browsers.
- **Cost:** free for commercial use since 2025, including former Club plugins. It is a proprietary "standard no-charge" licence owned by Webflow, not open source.
- **Setup:** npm only.
- **Complexity:** low. Registered once, used through `@gsap/react`'s `useGSAP` for cleanup.

**View Transitions API**
- **Use:** cover-to-case-study morph and the theme reveal.
- **Why:** native, zero bytes. Same-document view transitions are Baseline (including Firefox 144). Firefox's first release lacks transition *types*, so we don't rely on types.
- **Cost:** free.
- **Setup:** none.
- **Complexity:** low. It degrades to instant navigation.

*The next two tools (Blender, glTF Transform) were only needed for the avatar and are **deferred** with it (§0). The Stack is built in code.*

**Blender 4.x / 5.x** (deferred)
- **Use:** refine the head mesh, retopology/decimation, sculptural material look-dev, model both glasses, bake ambient occlusion, export GLB, render poster images.
- **Why:** the free standard tool. Its glTF exporter is maintained by Khronos.
- **Cost:** free (GPL).
- **Setup:** desktop install.
- **Complexity:** learning curve if you haven't used it. The pipeline in §6 lists exact steps, and the glasses are simple geometry.

**glTF Transform CLI** (deferred)
- **Use:** Meshopt geometry compression, texture resize, KTX2/WebP conversion, pruning, deduplication.
- **Why:** de facto standard, scriptable, so it is reproducible as an npm script.
- **Cost:** free (MIT).
- **Setup:** `npx`. KTX2 output also needs **KTX-Software** (`toktx`, free) installed locally.
- **Complexity:** low.

**gltf-viewer.donmccurdy.com / three.js editor**
- **Use:** check a GLB's materials, size and validity in the browser.
- **Cost:** free.
- **Setup:** none.
- **Complexity:** none.

### 5.2 Avatar capture: options compared (deferred, kept for reference)

| Method | Likeness | Mesh quality | Cost | Setup | Privacy | Verdict |
|---|---|---|---|---|---|---|
| **KeenTools FaceBuilder for Blender** (photo-fitted head model) | High; built from your multiple photos | Clean, animation-ready topology | Paid subscription. Historical individual plans were about US$18/month or $179/year; prices rose in July 2026, so check keentools.io/buy and whether a trial exists | Blender add-on and account | Runs locally; photos never leave your machine | **Recommended primary**, if the free spike isn't good enough |
| **Photogrammetry** (RealityScan mobile, free, or similar) | Highest for the face surface; hair is poor | Dense, noisy; needs decimation/retopology in Blender | Free | Phone app + Epic account. RealityScan's export route is through Sketchfab | Uploads to the vendor's cloud for processing | **Free spike #1.** Best if a helper can do a careful capture |
| **AI image-to-3D** (Meshy, Tripo, Rodin, Hunyuan3D) | Low to medium. Tests in 2026 found faces "averaged out", with artificial-looking eyes; head-specific research methods beat general tools on identity | Usable; textures often have artefacts | Meshy free tier: CC BY 4.0 output but downloads restricted; Tripo free tier: non-commercial; paid plans about US$20/month | Web account | Your face photos are uploaded to a third party; check each tool's training/data terms | **Free spike #2**, mainly as a fallback for the sculptural direction, where texture doesn't matter |
| **Hunyuan3D (self-hosted, open weights)** | As above | As above | Free | Needs a capable NVIDIA GPU and a Python setup | Local | Optional. The licence excludes the EU, UK and South Korea and is capped at 1M MAU; fine for a portfolio elsewhere, but verify for your location |
| Ready Player Me / avatar services | Stylised, not you | n/a | n/a | n/a | n/a | **Excluded.** Ready Player Me's public service shut down on 31 January 2026 |
| Gaussian splatting | Very high, photographic | Not a mesh: can't swap glasses or relight to match a theme | Free tools exist | Heavy runtime | Varies | **Excluded.** It fights the lighting concept and the glasses requirement |

**Recommendation:** run two free spikes on the same photo set (photogrammetry, and one AI tool) and score likeness blind with someone who knows you. If neither reaches the bar in §6.2, use one month of FaceBuilder. In every case, finish in Blender with the sculptural material (D2), which hides the weakest part of every method (texture).

### 5.3 AI image generation

- **Use:** moodboards and style exploration in Phase 1 only, for example "graphite studio under a single tungsten key light, ceramic slabs".
- **Why:** fast exploration of lighting and material ideas before any 3D time is spent.
- **Cost and setup:** any tool you already have access to (ChatGPT, Gemini, Midjourney). No new subscription needed.
- **Not used for production assets.** Generated imagery on a portfolio undermines the credibility the site is meant to build, and the brief forbids invented content. Every production visual is either a real project capture, a real photo of you, or a 3D render of our own scenes.

### 5.4 Evaluated and not recommended

| Tool | Why not |
|---|---|
| Lenis (smooth scroll) | It hijacks native scrolling, which affects accessibility, find-in-page and anchor links, to buy feel. GSAP ScrollTrigger works with native scroll. Optional later if testing shows a real need. |
| Theatre.js | Visual timeline editor; overkill for two choreographies. |
| Spline | Its runtime is heavy and its scenes are hard to keep in sync with our theme and data. It is also another account. |
| `@react-three/postprocessing` | Bloom, depth-of-field and similar effects are where "futuristic" turns into "neon". The look comes from materials and light instead. Revisit only for a subtle film grain, which CSS can also do. |
| WebGPURenderer | See Three.js above. Revisit in 2027. |
| Next.js / framework migration | Not needed. Prerendering is achieved inside the current Vite plugin (§4.6). |
| Figma | Useful but optional. The 3D and motion can't be judged in static frames, so art direction is approved through style tiles plus code prototypes. A Figma file can be produced if you want to iterate there; the Figma connection is available in this environment. |

---

## 6. 3D production pipeline

> **Status (15 Dec 2026):** the head avatar (§6.1–§6.2) is **deferred**. It is kept here as reference for if it is resumed. §6.3 (The Stack) is in scope.

### 6.1 Head avatar: overview

```
Photo capture → method spikes (free) → likeness review (gate)
  → chosen method → Blender cleanup → sculptural material → glasses (2 variants)
  → bake (AO, normal) → export GLB → optimise (glTF Transform) → validate
  → poster renders (dark/light) → integrate (HeadScene) → QA on devices
```

### 6.2 Steps and acceptance criteria

1. **Photo capture** (you, with a helper if possible).
   - 20–40 photos in one session.
   - Light: even, diffuse daylight (overcast or by a large window, no direct sun or flash).
   - Pose: neutral expression, mouth closed, eyes open, no glasses, hair as you normally wear it.
   - Angles: a ring at eye level every 15–20° from profile to profile, plus a ring slightly above and one slightly below.
   - Camera: phone main lens (1×, not wide), fixed exposure if possible, background plain and uncluttered.
   - Also needed: 3 sharp reference photos (front, ¾, profile) for checking likeness, and photos of **your actual prescription glasses and sunglasses** (front, side, top) for modelling.
2. **Spikes** (about 1–2 hours each): run the same photos through photogrammetry (RealityScan) and one AI tool. FaceBuilder joins only if needed (D3).
3. **Likeness gate:** render each candidate at front, ¾ and profile, in grey clay, next to the reference photos.
   - **Pass:** two people who know you identify you from the ¾ clay render without being told it's you, and you're comfortable with it being public.
   - **Fail on all methods:** fall back to the stylised option (§11, R1).
4. **Blender cleanup:**
   - Crop at the neck with a clean, bevelled base (bust cut).
   - Remove scan noise; target **30–50k triangles** for full tier and a **10–15k** LOD for lite tier.
   - Hair: keep it as a sculpted mass (no hair cards), which suits the sculptural direction.
5. **Material:**
   - One PBR material family per §2.8 (graphite satin and ceramic matte), shared with the Stack so the two belong to one world.
   - Bake ambient occlusion and a normal map from the high-poly mesh: **2K** maximum, 1K for lite tier.
   - No skin albedo if D2 is sculptural.
6. **Glasses:**
   - Two frame meshes modelled to match your real frames (simple geometry: front, bridge, temples).
   - **Sunglasses:** dark tinted lens, using the environment reflection plus a fresnel term (no transmission).
   - **Prescription:** clear lens, using a faint reflection only. Real refraction (`transmission`) is too costly for the gain.
   - Named nodes `Glasses_Sun` and `Glasses_Rx`, parented to the head with the same pivot.
7. **Export:** GLB from Blender: Y-up, applied transforms, origin at the neck base, scale in metres, no cameras or lights.
8. **Optimise:**
   - Geometry: `gltf-transform meshopt`.
   - Textures: KTX2. UASTC for normal maps, ETC1S for AO and roughness. This requires KTX-Software.
   - Clean up: prune and dedup.
   - Make it reproducible as `npm run assets:head` (a dev-only script).
9. **Validate:**
   - Khronos glTF validator: 0 errors.
   - Size: **≤ 1.5 MB full, ≤ 600 KB lite**.
   - Loads in gltf-viewer with both glasses toggled.
10. **Poster renders:** Blender (or an in-app capture) renders `head-dark.webp` with sunglasses and `head-light.webp` with prescription glasses, at the exact framing used on the site, ≤ 60 KB each. These are the WebGL-off and loading-state images.
11. **Integration** (`HeadScene`):
    - Idle slow turn (about 30 s per revolution; disabled under reduced motion).
    - Drag to rotate 360° with inertia, and keyboard arrows when the slot is focused, with an accessible label: "3D portrait of Mohamed Elemshaty, drag or use arrow keys to rotate".
    - Subtle look-at towards the cursor, clamped to ±15°.
    - Glasses visibility switches on theme change, synced with the light transition.

### 6.3 The Stack (hero)

- Procedural in code: five `RoundedBox` slabs, with labels from `capabilities.ts` rendered with drei `Text` (SDF) using the self-hosted Monaspace font file.
- No GLB and no textures: environment from `Lightformer`s, contact shadow baked once.
- Scroll explode: slab offsets interpolated from a single progress value (§4.8).
- Posters `stack-dark.webp` and `stack-light.webp` rendered from the scene itself.

### 6.4 Other 3D

None in scope. Project showcases use real screenshots and short video loops with CSS lighting effects. Any further 3D waits for the Lab (D5), each piece justified by what it explains.

---

## 7. Visual asset requirements

### 7.1 Required

| Asset | Source | Who | Spec |
|---|---|---|---|
| Project captures at 2× | Screen capture of live sites | Me | 2400 px wide WebP, light/dark captures where a product has both modes; replaces the current 1016–1358 px captures, which look soft on 2× screens |
| Typeface files | Instrument Serif, Monaspace Neon (OFL) | Me | Latin subset woff2 |
| 3D poster renders (2) | Rendered from the Stack scene | Me | `stack-{dark,light}`, WebP ≤ 60 KB |
| Emshaty wordmark | Typeset in Mona Sans | Me | SVG, used in the header and OG image |
| OG image ("Emshaty, Fullstack Engineer", dark) and per-project OG images | Rendered from the site | Me | 1200×630 PNG |
| Favicon set ("E" monogram) | Designed | Me | SVG with `prefers-color-scheme`, plus PNG fallbacks |
| Portrait | Existing `portrait.webp` | — | Kept; a higher-resolution original would help (optional) |

### 7.2 Optional enhancements

| Asset | Value | Note |
|---|---|---|
| Short screen recordings of each featured project's key flow | Shows products working, not just screenshots | 6–10 s loops, muted, ≤ 1.5 MB WebM/MP4 each, with poster; recorded by me from the live sites; only flows that are public |
| A new portrait in evening light and one in daylight | Ties the About photo fallback to the theme concept | Only if you want; the current portrait works as fallback |
| Moodboard images (AI-generated or collected) | Phase 1 alignment only | Never shipped |
| Lab experiment captures | When the Lab exists | — |

### 7.3 Not needed

Résumé PDF (removed, §0), head photo set and glasses photos (avatar deferred), HDR environment maps (procedural lighting instead), stock photography, icon packs (Lucide stays).

---

## 8. Implementation phases

| Phase | Goal | Completion criteria |
|---|---|---|
| **0 (Alignment)** | Decisions D1–D5 and content answers; baseline measured | Decisions recorded in this file; baseline Lighthouse/bundle report committed under `docs/` |
| **1 (Art direction)** | Approve the look before building it | Moodboard, two style tiles (dark/light), and a coded **hero + one case-study prototype** on a preview URL; you approve |
| **2 (Foundations)** | Platform for everything after | React 19, theme system, tokens, fonts, motion infrastructure, 3D island with tiers and posters, CSP, prerender, budgets in CI, all green; site visually unchanged apart from the theme toggle |
| **3 (Content and structure)** | New IA with real copy | `/work` routes and redirects, all sections recomposed per §3.3 in both themes, copy from verified sources, Emshaty brand applied, no résumé references |
| **4 (Hero and How I build)** | The Stack and its scroll story | Stack scene meets budgets and tiers; explode syncs with How I build; posters correct |
| **5 (Work and case studies)** | Projects as the strongest section | Light-table plates, video loops (if made), View Transition into case studies, new case-study layout |
| **6 (Avatar)** | **Deferred** (§0) | — |
| **7 (Hardening and launch)** | Production quality | Every QA check in §10 passes; Definition of Done (§12) met; deployed |

**Dependencies:**

- Phase 1 gates all visual work.
- Phase 2 gates Phases 3–6.
- No 3D code is written before Phase 1 approval and the asset specs in §6–§7.

---

## 9. Task breakdown

Complexity scale: **S** (about half a day), **M** (1–2 days), **L** (3–5 days), **XL** (over a week, to be split further when started).

### Phase 0: Alignment

**A-01: Record decisions and content answers**
- **Objective:** close §0.
- **Scope:**
  - Get your answers on D1–D5 and the open content questions.
  - Update this document's §0 with the outcomes.
- **Depends on:** nothing.
- **Deliverables:** updated §0.
- **Acceptance:** every decision has an answer or an explicit "use the recommendation".
- **Complexity:** S.
- **Tech:** none.

**A-02: Performance and quality baseline**
- **Objective:** know the starting point.
- **Scope:**
  - Lighthouse (mobile and desktop) on the production URL for home and one case study.
  - Bundle sizes; axe results.
  - Record Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS) and Interaction to Next Paint (INP) as measured in the lab.
- **Depends on:** nothing.
- **Deliverables:** `docs/baseline-2026-12.md`.
- **Acceptance:** numbers recorded with tool versions and device profile.
- **Complexity:** S.
- **Tech:** Lighthouse, Playwright.

### Phase 1: Art direction

**AD-01: Moodboard**
- **Objective:** align on lighting, materials, typography and composition references.
- **Scope:**
  - 20–30 references: real sites, photography, product renders.
  - A few AI-generated lighting studies of the "Studio Hours" concept.
  - Annotated per principle (§2.3).
- **Depends on:** A-01.
- **Deliverables:** `docs/art-direction/moodboard.md` with images.
- **Acceptance:** you confirm the direction or redirect it.
- **Complexity:** S.
- **Tech:** image generation (optional).

**AD-02: Style tiles, dark and light**
- **Objective:** fix colour, type and material language before layout.
- **Scope:** two tiles showing the colour tokens, type scale with all three faces, buttons, links, rules, metadata, a project plate, and a Stack material swatch in each theme.
- **Depends on:** AD-01.
- **Deliverables:** an HTML page at a hidden `/_style` route on a preview deployment, or images.
- **Acceptance:** all text tokens meet WCAG AA (4.5:1 body, 3:1 large and UI) in both themes; you approve.
- **Complexity:** M.
- **Tech:** CSS.

**AD-03: Token specification**
- **Objective:** finalise semantic tokens.
- **Scope:** colour, type, spacing, radius, motion durations and easings, plus 3D material parameters per theme.
- **Depends on:** AD-02.
- **Deliverables:** a token table in this document plus `src/theme/tokens.css` (prepared, not yet wired).
- **Acceptance:** contrast checks scripted and passing.
- **Complexity:** S.
- **Tech:** CSS custom properties.

**AD-04: Typeface trial**
- **Objective:** confirm Instrument Serif and Monaspace with Mona Sans.
- **Scope:**
  - Set the hero, a case-study cover and metadata rows in both themes.
  - Subset files and measure their size.
- **Depends on:** AD-02.
- **Deliverables:** subset woff2 files and the measured size.
- **Acceptance:** total added font weight ≤ 70 KB; legible at 14 px metadata size.
- **Complexity:** S.
- **Tech:** fonts.

**AD-05: Coded prototype (hero + one case study)**
- **Objective:** judge motion and 3D in the medium itself.
- **Scope:**
  - A throwaway branch with the hero layout, a basic Stack scene (untextured), the theme toggle with circular reveal, and one case-study cover with a View Transition.
  - Deployed to a Vercel preview.
- **Depends on:** AD-03, AD-04.
- **Deliverables:** preview URL plus a short screen recording.
- **Acceptance:** you approve the direction. Prototype code is not merged.
- **Complexity:** L.
- **Tech:** R3F, GSAP, View Transitions.

**3D-01 to 3D-03: Avatar capture and spikes.** Deferred with the avatar (§0).

### Phase 2: Foundations

> **Status (15 Dec 2026): done.** Every task below is implemented, tested and committed separately, except F-06 (deferred with the avatar). Results are logged in `docs/baseline-2026-12.md`.
>
> | Task | Commit | Result |
> |---|---|---|
> | F-01 React 19 | `e9c069c` | React 19.3. No code changes needed. Initial JS rose from 92.5 to 115.9 KB gz. |
> | F-02/F-03 Theme and tokens | `7a16c96`, `a7cae4d` | Dark default plus light, the "Lights" switch, no flash, contrast and hard-coded-colour guards in `npm test`. |
> | F-04 Motion | `caff9f7` | GSAP loads after first paint (30.8 KB gz). The hero heading is now the LCP element. CLS while scrolling is 0.008. |
> | F-05/F-07 3D island and CSP | `16c439e` | `src/three/`, tiers, posters, context-loss fallback. 3D chunk 244 KB gz (budget 260). 0 CSP violations. |
> | Q-01 CI | `6f0dab9` | `.github/workflows/ci.yml`: budgets, Playwright (60 tests) and Lighthouse CI. |
> | F-08 Prerender | `7249da8` | Every static route is in its HTML and hydrates in place. Pages read without JavaScript. |
>
> **Where the build departed from this plan, and why:**
> - **One canvas per 3D slot, not a shared `View.Port` canvas (F-05).** With the avatar deferred, the Stack is the only 3D surface. drei's `View` would also put 3D code in the initial bundle. Revisit if a second scene is added.
> - **3D text is drawn to a canvas texture, not with troika (F-05/F-07).** This saves about 40 KB gz and a font fetch. It also removes both Phase 1 CSP failures (the blob worker and the CDN glyph fallback) instead of working around them.
> - **ScrollTrigger is not loaded yet (F-04).** Reveals use IntersectionObserver. ScrollTrigger (+17 KB gz) will load with the Phase 4 scene that scrubs, which keeps the motion chunk at 31 KB instead of 48.
> - **Monaspace is served as "Emshaty Mono" (F-03).** This is a subset renamed as the OFL's Reserved Font Name requires. Fontsource's full file would have put the added fonts at 85.6 KB, over the 70 KB budget; they are now 64.5 KB.
> - **Unknown URLs are served `spa.html` (F-08).** This is an empty shell, so 404s don't briefly show the prerendered home page. `vercel.json` rewrites to it; the CSP is unchanged.
> - **A QA build (`npm run build:qa`) adds test-only routes (`/__qa/three`) and a `?tier=` override.** Headless browsers render WebGL in software and would otherwise always get tier 0. Production builds contain neither.

**F-01: Upgrade to React 19**
- **Objective:** unlock R3F 9 and drei 10.
- **Scope:**
  - Bump `react`, `react-dom` and their types.
  - Fix any type or deprecation fallout.
  - Run build, tests and axe; smoke-test every route and the contact form.
- **Depends on:** Phase 1 approval.
- **Deliverables:** a PR containing only the upgrade.
- **Acceptance:** build, tests and axe green; no console errors; bundle size delta recorded.
- **Complexity:** S.
- **Tech:** React.

**F-02: Theme system**
- **Objective:** dark default plus light, no flash, persisted.
- **Scope:**
  - `ThemeProvider`, `data-theme` on `<html>`, and `/theme-init.js` loaded pre-paint.
  - Tailwind 4 `@custom-variant` for theme-specific styles.
  - Header toggle (`aria-pressed`, labelled), `theme-color` meta per theme, and the View Transition circular reveal.
- **Depends on:** F-01, AD-03.
- **Deliverables:** a working toggle across the current site.
- **Acceptance:**
  - No flash of the wrong theme on hard reload with either stored value or none.
  - Keyboard operable; announced state correct.
  - Reduced motion gives an instant swap.
- **Complexity:** M.
- **Tech:** CSS variables, View Transitions.

**F-03: Token and typography migration**
- **Objective:** move all styles onto semantic tokens.
- **Scope:**
  - Replace the paper/ink tokens with semantic ones in both themes.
  - Add Instrument Serif and Monaspace with preload.
  - Update the type-scale classes.
- **Depends on:** F-02, AD-04.
- **Deliverables:** the current layout rendered correctly in both themes.
- **Acceptance:** axe 0 violations in both themes; no hard-coded colours left (lint by grep in a test).
- **Complexity:** M.
- **Tech:** Tailwind 4.

**F-04: Motion infrastructure**
- **Objective:** one way to animate.
- **Scope:**
  - Add `gsap` and `@gsap/react`; register ScrollTrigger and SplitText once.
  - `useReveal` and `useSplitReveal` hooks, and a reduced-motion gate.
  - Remove the CSS hero keyframes in favour of the shared system.
- **Depends on:** F-01.
- **Deliverables:** `src/motion/`.
- **Acceptance:**
  - Reduced motion disables all scroll choreography (tested).
  - No layout shift from reveals (CLS < 0.05).
  - GSAP loaded at ≤ 45 KB gz.
- **Complexity:** M.
- **Tech:** GSAP.

**F-05: 3D island and capability tiers**
- **Objective:** the safe container for all 3D.
- **Scope:**
  - Lazy `Stage` (single Canvas plus `View.Port`) and `ThreeSlot` with poster images.
  - Tier detection (§4.4), `PerformanceMonitor` downgrade, `webglcontextlost` fallback.
  - `?static` flag; dispose on unmount.
- **Depends on:** F-01.
- **Deliverables:** `src/three/` with a test scene.
- **Acceptance:**
  - With WebGL disabled the 3D chunk is never requested.
  - With it enabled, the chunk loads after `load` + idle.
  - Initial JS unchanged.
  - The poster is shown until the first frame.
- **Complexity:** L.
- **Tech:** R3F 9, drei 10, three.

**F-06: Asset pipeline scripts.** Deferred: only needed for GLB files (avatar).

**F-07: CSP verification**
- **Objective:** keep the CSP strict while adding the theme script and 3D.
- **Scope:**
  - The external `/theme-init.js` file (same-origin; no header change).
  - troika configured with `useWorker: false` and a self-hosted font file.
  - Run the full site under the production CSP in Playwright.
- **Depends on:** F-02, F-05.
- **Deliverables:** a CSP test in CI.
- **Acceptance:** 0 CSP violations with 3D active and when the theme is toggled; `vercel.json` CSP unchanged, or tightened.
- **Complexity:** S.
- **Tech:** CSP, Playwright.

**F-08: Prerender page content**
- **Objective:** hero text in HTML; better LCP, SEO and no-JS behaviour.
- **Scope:**
  - Extend `build/static-pages.ts` to `renderToString` each static route (static router), inject the markup into `#root`, and switch the client to `hydrateRoot`.
  - Make components server-safe (no `window` in render).
- **Depends on:** F-01, F-02.
- **Deliverables:** prerendered HTML for all routes.
- **Acceptance:**
  - No hydration warnings.
  - With JS disabled every route shows full content.
  - LCP element present in the initial HTML.
  - Tests cover the rendered HTML of `/` and one case study.
- **Complexity:** L.
- **Tech:** react-dom/server, React Router static.

**Q-01: Budgets and CI**
- **Objective:** make regressions visible.
- **Scope:**
  - GitHub Actions workflow: `npm ci`, typecheck, test, build.
  - Bundle-size check: initial JS ≤ 130 KB gz, 3D chunk ≤ 260 KB gz.
  - Playwright smoke and axe in both themes; Lighthouse CI on the preview with thresholds (§10).
- **Depends on:** F-05.
- **Deliverables:** `.github/workflows/ci.yml`.
- **Acceptance:** the CI run fails on a deliberately broken budget and passes on main.
- **Complexity:** M.
- **Tech:** GitHub Actions, Playwright, Lighthouse CI.

### Phase 3: Content and structure

> **Status (15 Dec 2026): done.** Each task is committed separately and covered by tests (`scripts/content.test.mjs`, `e2e/home.spec.ts`, `e2e/smoke.spec.ts`). Results are logged in `docs/baseline-2026-12.md`.
>
> | Task | Commit | Result |
> |---|---|---|
> | C-02 Brand and copy | `97f92bc` | Emshaty brand, verified copy (backend, database and auth work on Masar and Learn2UX from your answers), résumé removed everywhere. OG image and favicons rendered from the tokens by `npm run brand`. |
> | C-01 `/work` routes | `d3a38b5` | `/projects*` answers 308 to `/work*` (query kept) on Vercel, in preview and in the router; one list in `src/lib/redirects.ts`, kept equal to `vercel.json` by a test. |
> | C-03 Hero | `e53b110` | Prototype composition. Wordmark fitted with container units, no overflow from 360 to 2560 px, still the LCP element on desktop and phone. Posters re-rendered with six layers. |
> | C-04 How I build | `2bc4ad8` | Sticky Stack beside six layer rows; numbered section headings with a serif accent. |
> | C-05 About | `2df7f41` | Full name, bio, timeline; portrait under the theme's key light, pointer hot spot, scroll drift; all off under reduced motion. |
> | C-06 Contact | `0bb638c` | The address as the finale, one Tab from the heading; copy button announced in a live region. |
> | C-07 Header | `aa96278` | `aria-current` follows the section being read; Escape returns focus to the menu button. |
>
> Lighthouse CI (mobile, median of 3, local): `/` Performance 100, LCP 1.0 s (the wordmark), CLS 0.001; `/work/masar` Performance 100, LCP 1.1 s, CLS 0.022 (the known W-03 shift). Initial JS 115.6 KB gz.
>
> **Where the build departed from this plan, and why:**
> - **On phones the Stack sits small, beside the wordmark, not behind the type at 35% (C-03).** At the planned size the poster covered more area than the wordmark and became the LCP element (2.4 s instead of 1.0 s in Lighthouse). A test now fails if it does again. Revisit with the live scene in H-01, which can draw behind the type without being an LCP candidate.
> - **The hero order follows the approved prototype (C-03):** statement and actions first, the wordmark anchoring the bottom of the screen, rather than wordmark first as in §3.3.
> - **The posters were re-rendered from the Phase 1 prototype scene (C-03).** They needed the new Auth layer. H-03 still renders them from the production Stack scene, by script.
> - **The Stage chunk is now in production builds, unused (C-03).** The hero's `ThreeSlot` refers to it; with `scene={null}` it is never requested. The QA test scene stays out of production, enforced by `npm run budgets`.
> - **The active layer row in How I build is left to H-02**, which lights the matching slab at the same time.

**C-01: Routes `/work` and redirects**
- **Objective:** the new IA without broken links.
- **Scope:**
  - Rename the routes; permanent redirects from `/projects*` in `vercel.json` and the router.
  - Sitemap and meta updated.
- **Depends on:** F-08.
- **Deliverables:** routes.
- **Acceptance:** every old URL returns 308 to the new one; tests updated; sitemap lists only new URLs.
- **Complexity:** S.
- **Tech:** React Router, Vercel.

**C-02: Brand and copy integration**
- **Objective:** final, verified copy under the Emshaty brand.
- **Scope:**
  - `site.ts`: brand "Emshaty", name "Mohamed Elemshaty", title "Fullstack Engineer", public email, availability "Open to opportunities".
  - Remove every résumé field, link, test and README section.
  - Update `<title>`, meta, OG, and JSON-LD (`Person.name` "Mohamed Elemshaty", `alternateName` "Emshaty").
  - Per-project `contributions` and `sections` from evidence only, plus your Phase 3 answers.
- **Depends on:** A-01.
- **Deliverables:** content files, tests updated.
- **Acceptance:**
  - Every claim traceable to you or an existing source (reviewed claim by claim).
  - A test asserts no résumé references remain and the brand and title are consistent across HTML, meta and JSON-LD.
- **Complexity:** M.
- **Tech:** none.

**C-03: Hero layout**
- **Objective:** editorial hero with a 3D slot.
- **Scope:**
  - Composition per §3.3; SplitText headline reveal.
  - `ThreeSlot` for the Stack (poster for now); mobile composition.
- **Depends on:** F-03, F-04, F-05.
- **Deliverables:** a hero section in both themes.
- **Acceptance:** LCP element is the headline; no CLS; correct from 360 px to 2560 px wide.
- **Complexity:** M.
- **Tech:** CSS, GSAP.

**C-04: How I build section**
- **Objective:** the layers as a diagram.
- **Scope:** sticky split layout; capability rows from `capabilities.ts`; 3D slot for the exploded Stack; mobile becomes stacked rows with the poster.
- **Depends on:** C-03.
- **Deliverables:** the section.
- **Acceptance:** works without 3D (poster plus rows); keyboard and screen-reader order logical.
- **Complexity:** M.
- **Tech:** CSS, GSAP.

**C-05: About section**
- **Objective:** an editorial spread with a theme-lit portrait.
- **Scope:**
  - Serif statement, bio (full name here), and experience timeline.
  - Portrait with a CSS key-light treatment per theme (gradient light and shadow masks, `mix-blend-mode`), a pointer light sweep, and subtle parallax.
- **Depends on:** F-03.
- **Deliverables:** the section.
- **Acceptance:**
  - Complete and polished with no WebGL.
  - Effects off under reduced motion.
  - No layout shift.
- **Complexity:** M.
- **Tech:** CSS.

**C-06: Contact finale**
- **Objective:** one clear ending.
- **Scope:** the email as the dominant typographic element (`mailto:` plus a copy-to-clipboard button with a live-region confirmation), availability, social links, footer. The EmailJS form stays optional (only when its environment variables are set).
- **Depends on:** C-02.
- **Deliverables:** the section.
- **Acceptance:** email reachable in one Tab from the section heading; the copy button is announced to screen readers.
- **Complexity:** S.
- **Tech:** none.

**C-07: Header and navigation**
- **Objective:** a clear brand and quick navigation.
- **Scope:** Emshaty wordmark, section links (Work, How I build, About, Contact), theme switch; mobile menu restyle; active-section indicator.
- **Depends on:** F-02.
- **Deliverables:** header.
- **Acceptance:** focus order correct, Escape closes the menu, `aria-current` on the active section.
- **Complexity:** S.
- **Tech:** React.

### Phase 4: Hero and How I build (3D)

> **Status (15 Dec 2026): done, except two acceptance checks that need real hardware (below).** Each task is committed separately and covered by tests (`scripts/three.test.mjs`, `e2e/three.spec.ts`, `e2e/home.spec.ts`). Results are logged in `docs/baseline-2026-12.md`.
>
> | Task | Commit | Result |
> |---|---|---|
> | H-01 Stack scene | `efa485b` | One canvas fixed behind the home page draws the Stack into the anchor on screen: assembled in the hero, hidden over Work, separating as How I build arrives. Six slabs labelled from `capabilities.ts`, theme materials and lights from the tokens, a key light that follows the mouse. Loads after load and idle at tier ≥ 1; posters stay for tier 0, before the first frame, and on a lost context. |
> | H-02 Explode and active layer | `ccf2688` | The explode is a function of the How I build anchor's position (0 as it enters, 1 once pinned), so it is reversible and right at any scroll speed or after a resize. The row being read is marked and its slab slides out with its edge lit. Reduced motion shows the exploded state with no scroll motion. No long tasks while wheel-scrolling through the section and back (tiers 3 and 2, headless). |
> | H-03 Posters, OG image | `e8d111b` | `npm run posters` renders the posters from the production scene in their anchors' boxes; How I build has its own exploded poster. 23–47 KB each (budget 60). Tier 0 matches the live frame (extent within 1–2 px). The OG image shows the Stack. |
> | QA overrides | `45943ee` | The `?tier` override was in production builds (inert); it and the new `?dpr` override are now compiled out, and `npm run budgets` fails if either returns. |
>
> Lighthouse CI (mobile, median of 3, local): `/` Performance 100, LCP 1.0 s (the wordmark), TBT 30 ms, CLS 0.001; `/work/masar` Performance 100, LCP 1.1 s, CLS 0.022. Lighthouse's headless Chrome renders WebGL in software, so it gets tier 0 and these show the poster path. Initial JS 116.2 KB gz; 3D 248.7 KB gz (Stage and StackScene chunks; limit 260).
>
> **Not verified here, needing real hardware or a deployment:**
> - **GPU frame time (≤ 1.5 ms on a mid desktop) and 60 fps on a 2021 mid-range phone (H-01).** This container has no GPU; WebGL runs in SwiftShader. Check with the Performance panel on real devices before release.
> - **The OG image in a link-preview tool (H-03).** It needs a public URL.
> - **One headless-only artefact:** in SwiftShader, an opaque sticky header makes the compositor drop the canvas's bottom 73 px (the header's height, flipped). It disappears when the header is not fully opaque, so it is a software-compositing issue, but confirm on a real GPU that the Stack is never cut at the bottom of the screen.
>
> **Where the build departed from this plan, and why:**
> - **No ScrollTrigger (H-02).** The explode reads the anchor's position each frame with plain scroll maths, which is all it needs; the motion chunk stays at 31 KB instead of 48.
> - **One fixed canvas with two anchors, not one scene per slot (H-01).** The Stack is one object that travels from the hero to How I build, and the page holds one WebGL context.
> - **Canvas-texture labels, not SDF text (H-01).** As in F-05: no troika, no workers or font fetches for the CSP to allow.
> - **The environment is three light panels baked with `PMREMGenerator`, and the contact shadow a drawn texture (H-01)**, instead of drei's `Environment` and `ContactShadows`, which would bring HDR loaders and a second render pass.
> - **The lights turn with the object (H-03).** The prototype orbited its camera; the production scene turns the object, so the lights sit in the posed group to light the front faces as approved. Rendering the posters is what showed the difference.
> - **On phones the Stack still sits beside the wordmark, not behind the type (C-03 note).** Drawing behind the type is possible now, but it would cover the wordmark the LCP test protects; left as is.

**H-01: Stack scene**
- **Objective:** the hero object.
- **Scope:**
  - Procedural slabs, SDF labels from content, theme materials, Lightformer environment, baked contact shadow.
  - Cursor-driven key light (pointer), slow drift on touch.
- **Depends on:** F-05, C-03, AD-05.
- **Deliverables:** `StackScene`.
- **Acceptance:**
  - ≤ 1.5 ms GPU frame on a mid desktop; 60 fps on a 2021 mid-range phone at lite tier.
  - Theme interpolation smooth.
  - Matches the approved prototype.
- **Complexity:** L.
- **Tech:** R3F, drei.

**H-02: Scroll explode choreography**
- **Objective:** the hero object becomes the diagram.
- **Scope:**
  - ScrollTrigger progress drives slab separation into How I build.
  - The active layer row highlights its slab.
  - Reduced motion gives a static exploded state in the section.
- **Depends on:** H-01, C-04, F-04.
- **Deliverables:** choreography.
- **Acceptance:** no jank (no long tasks over 50 ms during scroll); correct at any scroll speed and on resize; reversible.
- **Complexity:** L.
- **Tech:** GSAP, R3F.

**H-03: Stack posters, OG image and favicon**
- **Objective:** fallbacks and brand assets.
- **Scope:**
  - Render `stack-{dark,light}.webp` from the scene.
  - New dark OG image: "Emshaty", "Fullstack Engineer", and the Stack.
  - "E" monogram favicon (SVG with light and dark).
- **Depends on:** H-01.
- **Deliverables:** images.
- **Acceptance:** posters ≤ 60 KB each; tier 0 visually close to tier 3; OG image verified in a link-preview tool.
- **Complexity:** S.
- **Tech:** three, Playwright.

### Phase 5: Work and case studies

> **Status (15 Dec 2026): done, except the new 2× captures (blocked) and W-02 (optional, not started).** Each task is committed separately and covered by tests (`e2e/work.spec.ts`, `e2e/case-study.spec.ts`, `e2e/transition.spec.ts`; axe now runs on all five case studies in both themes). Results are logged in `docs/baseline-2026-12.md`.
>
> | Task | Commit | Result |
> |---|---|---|
> | W-01 Light-table plates | `0b3e2bc` | Featured projects are plates: the screenshot on a raised plate, a serif title, index and type line, facts, layer strip, live site. The whole plate opens the case study; the live-site link stays its own target. The key light follows the pointer across the screenshot. The rest form a type-only index. `/work` shows every project as a plate. Images lazy with explicit sizes; CLS while scrolling `/` and `/work` under 0.01. |
> | W-03 Case-study layout | `d1f0dbd` | The approved prototype's spread: serif title at display size, summary at 30ch, cover across the measure, facts in a sticky column beside the text, em-dash lists, the next project in the serif. Only sections with content render. The case-study CLS (baseline note 4) falls from 0.022 to 0.001. |
> | W-04 Cover View Transition | `764238a` | Cover and title morph from plate to case study and back (Back replays it in reverse); the header stays on top. Back and Forward now restore the page's scroll position, so the cover returns to its plate. Off under reduced motion and Save-Data, and during the theme switch's reveal. |
>
> Lighthouse CI (mobile, median of 3, local): `/` Performance 100, LCP 1.0 s, CLS 0.001; `/work/masar` Performance 100, Accessibility 100, LCP 1.2 s, CLS 0.001. Initial JS 115.9 KB gz.
>
> **Not done or not verified here:**
> - **New 2× captures (W-01 dependency).** learn2ux.com, ksadonatella.tech, amenstories.com and www.antje-k.art reset the connection during the TLS handshake from this environment, although they are on its allowlist (masar.work loads). The plates use the existing ~1× screenshots, and the Donatella cover still shows an "Activate Windows" watermark. Capture from a machine that can reach the sites, or supply the images.
> - **W-02 video loops** are optional and were not started; they need the same access to the live sites.
> - **W-04 in Safari and Firefox 144+.** Only Chromium is available here; the tests run in Chromium. Browsers without View Transitions change pages instantly by design.
>
> **Where the build departed from this plan, and why:**
> - **Plates sit side by side only from 64rem (W-01).** At 48rem the text column could not hold the layer strip's six labels; tablets get the stacked phone layout with a wider measure.
> - **The layer strip folds into rows of three under 26rem (W-03).** Its labels collided on phones, on plates and case studies alike.
> - **Per-project transition names (W-04)** (`cover-<slug>`, `title-<slug>`) rather than one name moved to the clicked plate, so Back works without tracking which plate was opened.

**W-01: Light-table project plates**
- **Objective:** projects as the strongest section.
- **Scope:**
  - Featured plates with 2× captures, CSS light sweep following the pointer, Monaspace index, layer strip.
  - Index list for the rest.
- **Depends on:** C-03, the new captures.
- **Deliverables:** Work section and `/work`.
- **Acceptance:** each product visually distinct; plate images lazy with explicit sizes; no CLS.
- **Complexity:** M.
- **Tech:** CSS.

**W-02: Project video loops (optional)**
- **Objective:** show products working.
- **Scope:** record 6–10 s flows; encode WebM/MP4 with poster; play only when visible and not reduced motion; pause control.
- **Depends on:** W-01.
- **Deliverables:** videos plus a `video` field in the `Project` type.
- **Acceptance:** each ≤ 1.5 MB; never autoplays under reduced motion or Save-Data.
- **Complexity:** M.
- **Tech:** ffmpeg.

**W-03: Case-study layout**
- **Objective:** editorial case studies.
- **Scope:** cover with serif title, meta block, evidence-based sections, gallery (keep the dialog), next project; both themes.
- **Depends on:** C-01, F-03.
- **Deliverables:** page.
- **Acceptance:** all five projects render with no empty sections; axe 0.
- **Complexity:** M.
- **Tech:** CSS.

**W-04: Cover View Transition**
- **Objective:** continuity from plate to case study and back.
- **Scope:** `view-transition-name` on cover and title; wrap router navigations; back navigation reverses.
- **Depends on:** W-01, W-03.
- **Deliverables:** transitions.
- **Acceptance:** works in Chrome, Safari and Firefox 144+; instant elsewhere; disabled under reduced motion.
- **Complexity:** M.
- **Tech:** View Transitions.

### Phase 6: Avatar (deferred)

**3D-04 to 3D-08: Avatar build and integration.** Deferred (§0). §6.2 describes the work if it is resumed.

### Phase 7: Hardening and launch

**Q-02: Cross-browser and device QA**
- **Scope:** §10 matrix.
- **Depends on:** Phases 3–6.
- **Deliverables:** QA report in `docs/`.
- **Acceptance:** all blockers fixed.
- **Complexity:** M.

**Q-03: Performance pass**
- **Scope:** profile, then fix to meet §10 budgets on mobile lab runs and the field target.
- **Depends on:** Q-02.
- **Deliverables:** before/after report.
- **Acceptance:** budgets met.
- **Complexity:** M.

**Q-04: Accessibility audit**
- **Scope:** axe in both themes, keyboard-only walkthrough, VoiceOver and NVDA spot checks, reduced-motion walkthrough.
- **Depends on:** Q-02.
- **Deliverables:** report.
- **Acceptance:** 0 axe violations; no keyboard traps; all 3D controls operable.
- **Complexity:** M.

**Q-05: Launch**
- **Scope:** final content review with you, README updated (themes, 3D, asset pipeline), production deploy, post-deploy smoke test on production with real link previews.
- **Depends on:** Q-03, Q-04.
- **Deliverables:** live site.
- **Acceptance:** Definition of Done (§12).
- **Complexity:** S.

---

## 10. Testing and quality assurance

| Area | Method | Pass criteria |
|---|---|---|
| Visual quality | Playwright screenshots of every route × {dark, light} × {390, 768, 1440, 2560 px}, reviewed against approved prototypes; committed baselines for regression | Your sign-off; no unintended diffs over 0.1% after sign-off |
| Functional interactions | Playwright: nav, mobile menu, theme toggle, filter, gallery dialog, View Transitions, email copy button, contact form (mocked, if enabled) | All pass in CI |
| Theme switching | Hard reload with stored dark, stored light, and nothing stored; toggle mid-scroll; toggle while 3D is loading | No flash; 3D and DOM in sync; persisted |
| Responsive | Viewport matrix above plus landscape phone; real iPhone and Android | No horizontal overflow; 3D framing correct per breakpoint |
| No WebGL | Chromium with `--disable-webgl`, `?static`, and a forced context loss | Full content; posters shown; 3D chunk never requested (tier 0) |
| Reduced motion | `prefers-reduced-motion: reduce` emulation | No scroll choreography, idle rotation or animated reveals; one 3D frame |
| Performance (lab, mobile profile) | Lighthouse CI on preview | LCP ≤ 2.5 s, CLS ≤ 0.05, Total Blocking Time ≤ 200 ms, Performance ≥ 90 |
| Performance (bundle) | CI size check | Initial JS ≤ 130 KB gz; 3D chunk ≤ 260 KB gz; added fonts ≤ 70 KB |
| Performance (runtime) | Chrome Performance panel; `renderer.info`; mid-range Android (2021, real device) | 60 fps hero at lite tier; no long tasks over 50 ms during scroll; GPU memory released after leaving routes |
| Field | Vercel Speed Insights (optional) for four weeks after launch | INP ≤ 200 ms, LCP ≤ 2.5 s at p75 |
| Accessibility | axe (both themes), keyboard-only, VoiceOver (iOS/macOS), NVDA | 0 violations; all interactions keyboard-operable; 3D has a text alternative |
| SEO and brand | Per-route HTML inspection; Rich Results test for JSON-LD; link-preview check (LinkedIn Post Inspector, X) | Content in HTML; "Emshaty" in titles and OG; JSON-LD `Person` with name and `alternateName`; correct per-page description and image |
| Security | Production CSP applied in Playwright; `npm audit` | 0 CSP violations with the CSP unchanged (§4.7); no high or critical vulnerabilities |
| Browsers | Chrome, Edge, Firefox, Safari (latest two) on desktop; Safari iOS 17+ and Chrome Android | All criteria above pass; documented exceptions only (e.g. instant page change where View Transitions are unsupported) |

---

## 11. Risks and trade-offs

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | *Deferred with the avatar.* **Avatar likeness is poor or uncanny.** Image-to-3D tools average out faces; photoreal skin and eyes are hard | High | High: a bad likeness of you is worse than none | Sculptural material (D2); multiple methods behind a likeness gate; the About layout is complete with the photo alone; the avatar ships only if it passes. Fallback: a stylised low-poly bust, or skip the avatar |
| R2 | *Deferred with the avatar.* **Privacy of face photos** uploaded to AI or photogrammetry services | Medium | Medium | Prefer local methods (FaceBuilder, local Hunyuan3D); read each service's data and training terms before uploading; never commit photos to the repository |
| R3 | **Real-time 3D hurts mobile performance and battery** | Medium | High | Tiers, lazy island, single context, render only when visible, `frameloop="demand"` at rest, DPR caps, budgets enforced in CI |
| R4 | **iOS Safari WebGL context loss or memory limits** | Low | Medium | One context; no textures (procedural); dispose on unmount; context-loss handler falls back to posters |
| R5 | **3D distracts from the work** | Medium | High | One object (the Stack) in two places; Work uses real captures, not 3D |
| R6 | **React 19 upgrade side effects** | Low | Medium | Isolated PR (F-01) with the full test and QA pass before any 3D |
| R7 | **CSP regressions** from the theme script or 3D text | Low | Low–Medium | External same-origin theme script; troika without workers; CSP test in CI (F-07). No loosening planned |
| R8 | **Scope creep** (Lab, more scenes, post-processing) | High | Medium | Lab deferred (D5); any new 3D needs a written "what it explains" plus a budget before work starts |
| R9 | **Prerender complexity** (F-08) | Medium | Medium | Time-boxed; fallback is a static hero shell in `index.html` |
| R10 | *Not applicable (avatar deferred).* **Your time on Blender and capture** | Medium | Medium | Exact steps in §6; most Blender work is cleanup and simple glasses; the avatar runs in parallel so it never blocks launch |
| R11 | **Accessibility regressions** from motion and canvas | Medium | High | Canvas is `aria-hidden`; interaction on DOM elements; reduced-motion path; axe in CI in both themes |
| R12 | **Positioning mismatch** (D1) creates inconsistent copy | Medium | Medium | Resolve D1 first; C-02 does one consistent pass across site, meta, OG, JSON-LD and README |
| R13 | **Tool pricing or licences change** | Low | Low | No paid tools in scope; GSAP's no-charge licence reviewed at install time |
| R14 | **Content gaps** (backend detail, in-progress projects) block sections | Medium | Medium | Sections designed to look complete with current verified content; new detail slots in through the data model |

**Trade-offs taken deliberately:**

- **R3F over plain Three.js:** about 45 KB more in the lazy chunk, in exchange for shared React state and drei's `View`/performance helpers. Worth it for two scenes sharing a canvas.
- **WebGL over WebGPU:** we lose nothing visible and gain stability.
- **No avatar for now:** About is less novel, but it removes the highest-risk asset, every tool cost, and all CSP loosening. It can be added later as a second `View` in the same canvas.
- **No smooth-scroll library:** slightly less "buttery" feel, but correct native scrolling and accessibility.
- **One 3D object, not a 3D site:** less spectacle, but visitors reach the work in one scroll and the site stays fast.

---

## 12. Definition of done

The transformation is complete when all of the following are true:

1. **Identity:** the "Studio Hours" direction is implemented with dark as the default and a fully art-directed light theme. Stack materials, lighting, posters and the portrait's light treatment change with the theme, and you have signed off on both themes.
2. **Brand and positioning:** "Emshaty" is the brand in the header, titles, OG image and favicon. "Fullstack Engineer" is consistent across the site, metadata, OG images, JSON-LD and README. "Mohamed Elemshaty" appears in About and JSON-LD. Every factual claim traces to you or an existing source.
3. **Structure:** Hero, Work, How I build, About and Contact are live. `/work` and `/work/:slug` replace `/projects` with permanent redirects. No résumé references remain anywhere.
4. **3D:** the Stack scene and its scroll explode work at every tier.
5. **Progressive enhancement:**
   - With WebGL disabled, JS disabled or reduced motion on, all content and actions are available and the site looks intentional.
   - The 3D chunk is never in the initial bundle.
6. **Performance:** every budget in §10 passes in CI and on the listed real devices.
7. **Accessibility:** 0 axe violations in both themes, full keyboard operation including 3D controls, and screen-reader spot checks pass.
8. **SEO:** page content is prerendered into HTML; per-route meta, sitemap, robots and JSON-LD are correct; link previews are verified on LinkedIn and X.
9. **Security:** the CSP is unchanged or stricter (§4.7), with 0 violations in testing and no high or critical audit findings.
10. **Maintainability:**
    - Adding a project is still one entry plus images (and an optional video).
    - CI enforces build, tests, axe, bundle and Lighthouse budgets.
    - The README covers themes, 3D tiers and the brand assets.
11. **No placeholders:** no empty sections, lorem ipsum, invented metrics or unfinished routes, and the Lab is absent until it has real content.

---

## 13. Sources

Library versions and peer dependencies were read from the npm registry (`npm view`) on 14 December 2026:

- three 0.187.0
- @react-three/fiber 9.8.2, which peers react >=19 <19.4
- @react-three/drei 10.7.9, which peers react ^19 and fiber ^9; the React 18 line is fiber 8.18.0 with drei 9.122.0
- gsap 3.15.1
- @gltf-transform/cli 4.5.1

Repository facts were taken from `main` at `814df95`, with bundle sizes measured from a local production build.

- React Three Fiber v9 migration guide: https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide
- R3F installation: https://r3f.docs.pmnd.rs/getting-started/installation
- drei on npm: https://npmjs.com/package/@react-three/drei
- GSAP made free by Webflow: https://webflow.com/blog/gsap-becomes-free
- GSAP 3.13 release notes: https://gsap.com/blog/3-13/
- Three.js WebGPURenderer manual: https://threejs.org/manual/en/webgpurenderer
- Three.js 2026 overview (third party): https://www.utsubo.com/blog/threejs-2026-what-changed
- Three.js releases: https://www.github.com/mrdoob/three.js/releases
- KTX2Loader docs: https://threejs.org/docs/pages/KTX2Loader.html
- GLTFLoader docs: https://threejs.org/docs/pages/GLTFLoader.html
- glTF Transform CLI: https://www.npmjs.com/package/@gltf-transform/cli
- KTX2 compression discussion: https://discourse.threejs.org/t/compressing-a-gltf-textures-with-ktx2/40638
- Same-document View Transitions are Baseline: https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- Cross-document View Transitions support: https://caniuse.com/cross-document-view-transitions
- View Transitions in 2025: https://developer.chrome.com/blog/view-transitions-in-2025
- KeenTools FaceBuilder for Blender: https://keentools.io/products/facebuilder-for-blender
- KeenTools 2026.3 (price change): https://keentools.io/news/2026-3
- 2024 FaceBuilder pricing report: https://www.cgchannel.com/2024/03/keentools-ships-facebuilder-2024-1-for-blender/
- Photo-to-3D portrait test (Tripo, Meshy, Hunyuan3D): https://layerjourney.com/articles/photo-to-3d-portrait-test
- 12-model image-to-3D portrait benchmark: https://dev.to/minghui_gao_2d3346564327b/we-benchmarked-12-image-to-3d-ai-models-on-the-exact-same-34-portrait-plus-a-100-browser-local-3a8a
- Best AI 3D model generators 2026: https://fuser.studio/articles/best-ai-3d-model-generators
- Head reconstruction research (identity preservation): https://arxiv.org/html/2503.08516v1
- Meshy pricing and licence: https://docs.meshy.ai/pricing
- AI 3D generator pricing comparison (Nov 2026): https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared
- Hunyuan3D licence: https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE
- RealityScan Mobile: https://dev.epicgames.com/documentation/realityscan-mobile
- Ready Player Me acquisition and shutdown: https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/ and https://avatarsdk.com/blog/2026/08/31/avatar-platforms-2026-whos-alive-whos-gone/
