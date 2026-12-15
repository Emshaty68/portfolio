# Performance and quality baseline, December 2026 (task A-02)

This is the reference point for the transformation. Every later phase is compared against these numbers.

## Method

- **Build:** `main` at `814df95`, built with `npm run build`, served locally with `vite preview` (gzip).
- **Why local:** the production URL isn't reachable from the build sandbox. The local preview serves the same build output but has no CDN and no network latency of its own. Lighthouse's simulated throttling models a mobile connection either way.
- **Tool:** Lighthouse 12.8.2 with headless Chromium 1243. Each figure is the median of 3 runs.
- **Mobile profile:** Moto G-class emulation, 4× CPU slowdown, 150 ms RTT, about 1.6 Mbps.
- **Desktop profile:** the `desktop` preset.
- `VITE_SITE_URL` was not set, which affects the SEO score (see the notes).

## Results

| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 98 | 100 | 100 | 92 | 1.81 s | 2.07 s | 33 ms | 0.000 |
| `/` | desktop | 100 | 100 | 100 | 92 | 0.41 s | 0.49 s | 0 ms | 0.000 |
| `/projects/masar` | mobile | 98 | 100 | 100 | 92 | 1.81 s | 1.96 s | 23 ms | 0.021 |
| `/projects/masar` | desktop | 100 | 100 | 100 | 92 | 0.40 s | 0.48 s | 0 ms | 0.001 |

FCP is First Contentful Paint, LCP is Largest Contentful Paint, TBT is Total Blocking Time and CLS is Cumulative Layout Shift.

**Home page transfer (mobile, first load):** 349 KB over 10 requests.

| Type | Transfer |
|---|---|
| JS | 91 KB |
| Fonts | 96 KB |
| Images | 153 KB |
| CSS | 7 KB |

**Bundle (gzip -9):**

| Asset | Size |
|---|---|
| Initial JS | 92 KB |
| CSS | 7 KB |
| Contact-form chunk (loaded on submit) | 1.5 KB |
| Font files (3 subsets, raw) | 148 KB |

**Accessibility:** axe-core 4 found 0 violations on all 7 routes (December 2026 QA).

## Notes

1. **SEO 92:** the only failing audit is `canonical`. The tag is empty because `VITE_SITE_URL` isn't set in this build. **Action:** confirm that `VITE_SITE_URL` is set in the Vercel project. If it isn't, production has the same failure and no image in link previews.
2. **First paint waits for JavaScript.** FCP on mobile is 1.8 s because the page content is rendered by JavaScript (`#root` is empty in the HTML). Task F-08 (prerendering) targets this.
3. **The home page LCP element is the header name, not the hero heading.** The hero heading starts at opacity 0 (CSS entrance animation), and Lighthouse doesn't count invisible elements as LCP candidates. The new motion system (F-04) must keep the LCP element visible at first paint and animate something else, or animate only `transform`.
4. **CLS 0.021 on the case study (mobile)** is one shift, attributed to the metadata column (`div.flex.flex-col.gap-8.md:col-span-4`). The cause hasn't been diagnosed yet. It is below the 0.05 budget; investigate it in W-03. On desktop, the only shift is 0.001 on the `h1`. **Resolved in W-03:** with the new case-study layout the mobile CLS is 0.001.
5. **Run-to-run spread:** home mobile LCP ranged from 1.81 to 2.41 s across the three runs (median 2.07 s). Treat differences smaller than about 0.3 s as noise.

## Budgets to hold during the transformation

The full budget table is in §10 of the plan. These are the regression lines:

- Mobile Performance must stay **≥ 90** (today 98) after the 3D island ships.
- Mobile LCP **≤ 2.5 s** (today 2.07 s). It should *improve* after F-08.
- Initial JS **≤ 130 KB gz** (today 92 KB); the 3D code stays out of it.
- CLS **≤ 0.05** (today ≤ 0.021).
- Accessibility **100** and 0 axe violations in both themes.

## Change log

| Task | Initial JS (gz) | CSS (gz) | Note |
|---|---|---|---|
| Baseline (`814df95`) | 92.50 KB | 7.36 KB | React 18.3.1 |
| F-01 React 19 | 115.93 KB (+23.4 KB) | 7.36 KB | React and React DOM 19.3.1. React DOM 19 is larger, which leaves 14 KB of the 130 KB budget, so GSAP must load after first paint (Phase 1 finding 1). |
| F-02/F-03 theme and tokens | 116.56 KB (+0.6 KB) | 8.69 KB (+1.3 KB) | Dark default plus light theme. Fonts come from the unmodified `@fontsource` packages, not the Phase 1 subsets, so the Monaspace Reserved Font Name issue doesn't arise. Monaspace Neon (44 KB, used by the "Lights" label) now loads on every page; Instrument Serif (21 KB regular, 22 KB italic) loads only where the serif is used, which starts in Phase 3. |
| F-04 motion | 117.33 KB (+0.8 KB) | 8.67 KB | GSAP core and SplitText load after `load` and idle, as a separate 31.7 KB gz chunk, and never load with reduced motion or Save-Data. ScrollTrigger (+17 KB) is left for the Phase 4 scene that scrubs. The hero heading now moves with transform only, so it is the LCP element (baseline note 3). CLS while scrolling the whole home page: 0.008. |
| F-08 prerender | 114.4 KB (gzip -9, scripts/check-budgets.mjs) | 8.8 KB | Every static route's HTML now contains its content; the client hydrates it. Lighthouse CI (mobile, median of 3, local): `/` Performance 100, LCP 1.0 s, TBT 20 ms, CLS 0.001; `/projects/masar` Performance 100, LCP 1.1 s, CLS 0.021 (the known shift, note 4). Lighthouse CI serves and throttles differently from the Phase 0 runs above, so compare its numbers only with each other. |
| C-02 brand and copy | 114.1 KB | 8.8 KB | Résumé section removed. Brand "Emshaty" in the header, titles, OG image and favicon (generated by `npm run brand` from the tokens). |
| C-01, C-03..C-07 routes and sections | 115.6 KB | 8.9 KB | `/work` routes with 308 redirects. New hero, How I build, About, Contact and header. Lighthouse CI (mobile, median of 3, local): `/` Performance 100, LCP 1.0 s, TBT 50 ms, CLS 0.001; `/work/masar` Performance 100, LCP 1.1 s, CLS 0.022. The first hero build had the Stack poster as the LCP element on phones (2.4 s); it is now smaller than the wordmark. |
| H-01..H-03 the Stack | 116.2 KB | 8.8 KB | The 3D code (Stage and StackScene chunks, 248.7 KB gz) loads only at tier ≥ 1, after load and idle. Lighthouse CI (mobile, median of 3, local; tier 0 in headless Chrome): `/` Performance 100, LCP 1.0 s, TBT 30 ms, CLS 0.001; `/work/masar` Performance 100, LCP 1.1 s, CLS 0.022. Posters 23–47 KB each. |
| W-01, W-03, W-04 work and case studies | 115.9 KB | 9.6 KB | Plates, index, editorial case study, cover View Transition. Lighthouse CI (mobile, median of 3, local): `/` Performance 100, LCP 1.0 s, CLS 0.001; `/work/masar` Performance 100, LCP 1.2 s, CLS 0.001 (was 0.022, note 4). |
