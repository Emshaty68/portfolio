# Phase 1: Art direction, "Studio Hours"

**Status:** ready for your review, 15 December 2026. Nothing in the live app has changed. Phase 2 (Foundations) starts only after you approve this direction.

This folder holds the Phase 1 deliverables from the plan (§9, AD-01 to AD-05):

| Task | Deliverable | Where |
|---|---|---|
| AD-01 Moodboard | Replaced by look-dev frames rendered from the coded prototype (agreed in §0; no paid tools, no stock references) | `img/` |
| AD-02 Style tiles | Dark and light tiles: tokens, type, actions, colour with contrast, Stack material, portrait lighting | `img/style-tiles.webp` |
| AD-03 Token specification | Semantic tokens, prepared but not wired into the app | `src/theme/tokens.css` |
| AD-03 Contrast checks | Scripted, all 19 pairings pass in both themes | `scripts/check-contrast.mjs` |
| AD-04 Typeface trial | Subset files and measured sizes | `fonts/`, plus the table below |
| AD-05 Coded prototype | Hero, Stack, theme switch, How I build, one case study | Screenshots here; the screen recording was sent in the conversation (not committed) |

## How to read the screenshots

| Image | What it shows |
|---|---|
| `hero-dark.webp`, `hero-light.webp` | Hero, option A: **Emshaty** set across the full measure, **Fullstack Engineer** beneath it in Monaspace. Actions: Selected work, How I build, Contact. The Stack sits upper right, partly behind the wordmark. |
| `theme-reveal-on.webp`, `theme-reveal-off.webp` | Frames from the middle of the theme switch: a circle of new light grows from the switch. Inside it, the Stack's material is shown mid-change between graphite and ceramic. |
| `how-dark.webp`, `how-light.webp` | How I build: the Stack explodes into five labelled layers. The row in focus (03, API) pulls its slab forward and lights its edge. |
| `work-dark.webp` | A Selected work plate: the real Masar cover, serif title, layers, and a light sweep on hover. |
| `case-light.webp` | Case-study cover: an editorial serif title. The cover image morphs in from the plate (View Transition). |
| `about-dark.webp`, `about-light.webp` | The 2D portrait lit by the theme: a warm side light after hours, plain daylight in light mode. |
| `contact-dark.webp` | The finale is the email address, with a copy button and the three social links. |
| `mobile-*.webp` | Mobile composition. The Stack sits between the actions and the wordmark. In How I build it bows out, and the indexed rows carry the diagram. |
| `nowebgl-dark.webp` | No WebGL: a poster rendered from the scene stands in, and the page is otherwise identical. |
| `style-tiles.webp` | AD-02 tiles, dark and light side by side. |

Every word in the prototype comes from the existing content files or from your 15 December decisions. Nothing was invented.

## AD-03: tokens

The source of truth is `src/theme/tokens.css`. It holds colour, atmosphere, the 3D material parameters, type, spacing, radius and motion. The 3D scene reads its material values from the same CSS custom properties, so a colour change can't drift between the page and the Stack.

Changes from the plan's starting values (§2.4 has been updated):

- `ink-3` (metadata) failed on `bg-raised` in both themes (4.25 and 4.13:1). It is now `#83827D` dark / `#62666D` light, at ≥ 4.6:1 everywhere it is used.
- Added `control`: input borders and the switch track need 3:1 against the page. `rule` (hairlines) can't meet that, so it is now decorative only.
- Added `on-accent`, plus dark-theme `danger` and `success` for the contact form.
- `--text-editorial` is fitted so the seven-letter wordmark spans the measure: `clamp(4.5rem, 20.5vw, 22rem)`, up from 17vw.

The contrast output below is from `node scripts/check-contrast.mjs --markdown`:

| Foreground | Background | Minimum | Dark | Light | Use |
|---|---|---|---|---|---|
| `ink` | `bg` | 7:1 | 15.69:1 ✓ | 15.59:1 ✓ | Body text |
| `ink` | `bg-raised` | 7:1 | 14.78:1 ✓ | 14.36:1 ✓ | Body text on bands and plates |
| `ink` | `surface` | 7:1 | 13.74:1 ✓ | 17.79:1 ✓ | Text in inputs |
| `ink-2` | `bg` | 4.5:1 | 7.92:1 ✓ | 7.33:1 ✓ | Secondary text |
| `ink-2` | `bg-raised` | 4.5:1 | 7.46:1 ✓ | 6.75:1 ✓ | Secondary text on plates |
| `ink-2` | `surface` | 4.5:1 | 6.93:1 ✓ | 8.36:1 ✓ | Placeholder and help text in inputs |
| `ink-3` | `bg` | 4.5:1 | 4.91:1 ✓ | 5.06:1 ✓ | Metadata (14 px Monaspace) |
| `ink-3` | `bg-raised` | 4.5:1 | 4.62:1 ✓ | 4.66:1 ✓ | Metadata on plates |
| `accent` | `bg` | 4.5:1 | 10.40:1 ✓ | 6.65:1 ✓ | Links and accent text |
| `accent` | `bg-raised` | 4.5:1 | 9.79:1 ✓ | 6.12:1 ✓ | Links on plates |
| `accent-ink` | `bg` | 4.5:1 | 12.48:1 ✓ | 9.04:1 ✓ | Link hover |
| `on-accent` | `accent` | 4.5:1 | 10.40:1 ✓ | 7.58:1 ✓ | Text on accent buttons |
| `on-accent` | `accent-ink` | 4.5:1 | 12.48:1 ✓ | 10.31:1 ✓ | Text on accent buttons, hover |
| `accent` | `bg` | 3:1 | 10.40:1 ✓ | 6.65:1 ✓ | Focus ring (non-text, 3:1) |
| `control` | `bg` | 3:1 | 3.54:1 ✓ | 3.38:1 ✓ | Input borders and toggles (non-text, 3:1) |
| `control` | `surface` | 3:1 | 3.10:1 ✓ | 3.86:1 ✓ | Input borders against the input fill (non-text, 3:1) |
| `danger` | `bg` | 4.5:1 | 8.49:1 ✓ | 6.45:1 ✓ | Form error text |
| `danger` | `surface` | 4.5:1 | 7.44:1 ✓ | 7.37:1 ✓ | Form error text in inputs |
| `success` | `bg` | 4.5:1 | 10.66:1 ✓ | 5.68:1 ✓ | Form success text |

### 3D material and light, per theme

| Parameter | After hours | Daylight |
|---|---|---|
| Slab colour | `#3B4047` satin graphite | `#DCE3F7` matte ceramic, cool-tinted |
| Roughness / metalness | 0.34 / 0.3 | 0.82 / 0 |
| Edge (chamfer) line | tungsten `#E9B872`, intensity 1.6 | cobalt `#2A44C9`, intensity 1; the layer in focus takes the full accent |
| Key light | `#FFDDB0`, 5.5 | `#F4F7FF`, 3.4 |
| Fill / environment | 0.55 / 1.05 | 1.1 / 1.35 |
| Contact shadow opacity | 0.55 | 0.22 |
| Tone mapping | Neutral (keeps paper reading as paper; ACES turned it grey) | same |

All of these interpolate over 600 ms when the theme changes, matching the circular reveal.

## AD-04: typeface trial

Subsets are Latin only (Basic Latin, Latin-1, common punctuation, arrows), made with `pyftsubset`.

| File | Used for | Size |
|---|---|---|
| `instrument-serif-regular.woff2` | Case-study titles | 19.5 KB |
| `instrument-serif-italic.woff2` | One accent word per heading | 20.5 KB |
| `monaspace-neon-regular.woff2` (removed, see below) | Metadata, indices, the role line | 19.6 KB |
| **Added to every page** | | **59.6 KB (61,080 bytes), within the 70 KB budget** |
| `monaspace-neon-labels.woff` (removed, see below) | Stack labels, loaded only with the 3D scene | 8.5 KB |

The stock fontsource files would have been 87.6 KB. Mona Sans needs no change: the app's current file already contains the width axis (75–125%) used by the wordmark.

Metadata is legible at 14 px in both themes (see the style tiles). The wordmark is Mona Sans at 118% width, weight 620, tracking −0.035em.

**Licence point, resolved in Phase 2.** Both families are SIL OFL 1.1. Monaspace declares "Monaspace" a Reserved Font Name, and under the OFL FAQ a subset counts as a Modified Version, which may not use a reserved name. The two Monaspace trial subsets were therefore removed from `fonts/`. The site now uses **Emshaty Mono**: a renamed subset built from fontsource's unmodified file by `scripts/fonts/subset-mono.py` (22.9 KB), with its licence beside it in `src/theme/fonts/`. Instrument Serif declares no reserved name and is served from the unmodified `@fontsource` files. The 3D labels no longer need a font file: they are drawn to a canvas with the page's font (see `src/three/label.ts`).

## AD-05: what the prototype proves

The prototype is a separate throwaway Vite app (React 19.3, React Three Fiber 9.8, drei 10.7, three 0.187, GSAP 3.15, React Router 7). It was never added to this repository's dependencies.

**Verified in the medium:**

- **Theme switch.** The circular reveal from the switch is a same-document View Transition. The 3D material interpolates live inside the reveal. The choice persists, and an external pre-paint script prevents a flash.
- **One key light.** It follows the cursor in the hero and drifts slowly on touch devices.
- **Scroll explode.** The Stack separates into the How I build diagram, and the layer in focus pulls forward.
- **Cover morph.** The project cover and title morph between the plate and the case study (View Transitions), in both directions.
- **Under the production CSP** (the exact `vercel.json` policy): no console errors, no blocked requests, no requests to other hosts.
- **axe-core:** 0 violations on home and the case study, in both themes.
- **Lighthouse with WebGL off** (mobile, median of 3): Accessibility 100, Best Practices 100, CLS 0.
- **Without WebGL**, the poster tier works and the page is otherwise identical. A Save-Data check is in the code but was not tested.
- **Reduced motion** (tested): no line split, no View Transition on the theme switch (instant swap), and the explode snaps to its end state instead of scrubbing. In code but not visually checked: idle rotation and light drift stop.

## Findings that change Phase 2

These came from building the prototype. They don't change the direction, but they do change how it gets built.

1. **The initial JavaScript is over budget.**
   - The prototype's main chunk is 157.6 KB gz against the 130 KB budget (today's app is 92 KB).
   - GSAP core plus ScrollTrigger plus SplitText alone is 48.4 KB gz.
   - **Change:** load GSAP after first paint, together with the scroll choreography, and do the hero line reveal in CSS. The 3D chunk (315 KB gz) is already lazy and off the critical path.
2. **drei bundles its own copy of troika.**
   - drei 10.7.9 pins `troika-three-text@^0.52`. Installing troika 0.54 separately produced two copies, and `useWorker: false` configured the wrong one.
   - Under our CSP, Chrome blocks the blob worker without throwing. troika then waits on a dead worker forever, and the Stack never appears.
   - **Change:** never install troika separately (or pin it to drei's version), and add a Playwright test that loads the site under the production CSP and fails on any console error.
3. **troika silently fetches glyph data from a CDN** (`cdn.jsdelivr.net`) when it decides a character is missing.
   - A label subset cut to exactly the label characters still triggered it.
   - A full Basic Latin subset (8.5 KB) does not.
   - **Change:** keep the label font at full Basic Latin. The same CSP test catches any regression.
4. **Software WebGL has to be the poster tier.**
   - Lighthouse's Chrome renders WebGL in software (SwiftShader). With the scene drawing every frame under 4× CPU throttling, Total Blocking Time ran to minutes.
   - Real phones have GPUs, but low-end devices and some locked-down browsers don't.
   - **Change:** F-05 capability detection treats software renderers as tier 0, and the render loop runs on demand when nothing moves.
5. **The poster must not become the LCP element.**
   - With WebGL off, the full-viewport poster was the LCP element at 3.1 s (median 3.09 s; FCP 2.4 s).
   - **Change:** crop posters to the object's bounds and size them per breakpoint, so the wordmark stays the LCP element.
6. **The sticky 3D layer needs a rail.** A sticky element with a negative bottom margin overran its section by a full screen. The fix is an absolute rail the height of the stage, with the sticky viewport inside it.
7. **Editorial type can steal clicks.** The giant case-study title's line box covered the "← Selected work" link. Links near display type need their own stacking context, and the end-to-end tests will click them.
8. **SplitText's default ARIA is invalid on a `<p>`** (`aria-label` on a generic element). The fix: a visually hidden copy for screen readers, with the split copy `aria-hidden`.
9. **The portrait is a bright outdoor daytime photo.**
   - CSS lighting can turn it towards dusk (see `about-dark.webp`), but it will never look like the studio.
   - The optional asset in §7.2 (a portrait against a plain background, or in evening light) would carry the concept much further. This is your call; it isn't blocking.
10. **What headless capture can't show.**
    - Frame rate in the screen recording is low because it was captured with software rendering.
    - Motion feel and frame rate need checking on a real device during Phase 4.

## Decisions to confirm before Phase 2

**Approved as proposed on 15 December 2026** ("continue"). Phase 2 is built on all five; any of them can still be changed in Phase 3.

1. **The direction as a whole:** graphite and tungsten after hours, paper and cobalt in daylight, with the switch drawn as a light.
2. **Hero composition:** the wordmark across the full measure, with the Stack partly behind it.
3. **Serif accents:** one Instrument Serif italic word per heading ("end to end", "build", "work", "talk"), and serif case-study titles.
4. **Mobile:** in How I build, the 3D bows out and the indexed rows carry the diagram.
5. **The "Lights" switch label**, rather than an icon-only toggle.

## Reproducing

Run these from the repository root:

- `node scripts/check-contrast.mjs` checks the tokens.
- The prototype source is kept outside the repository: it is throwaway by design, and Tailwind's source scanning would pick up its class names if it lived inside. It can be committed on its own branch if you want it kept.
