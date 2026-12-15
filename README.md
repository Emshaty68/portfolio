# Portfolio

Personal site of Mohamed Elemshaty (Emshaty), fullstack engineer. React 19, TypeScript, React Router 7, Tailwind CSS 4 and Vite 6.

## Commands

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
npm test           # validate content (slugs, images, links, brand, SEO routes)
```

Requires Node 22.18 or newer (`npm test` relies on Node's built-in TypeScript type stripping).

## Adding a project

1. Export screenshots as WebP, about 1600px wide, into `public/images/projects/<slug>/`.
2. Add an entry to `src/content/projects.ts`. The `Project` type in `src/content/types.ts` documents every field; most are optional.
3. Run `npm test`.

That one entry produces the home page presentation, the row on `/work`, the case study at `/work/<slug>` (with its own static HTML, title and link preview), the "Used in" links in the capabilities section, the sitemap entry and the "Next project" link.

- Order in the array is display order.
- `featured: true` gives a project the large presentation on the home page. Leave it off for the compact list.
- `layers` says which parts of the application you worked on (`interface`, `state`, `api`, `data`, `auth`, `delivery`). It drives the layer strip on the project and connects it to the capabilities section.
- `sections` holds optional case-study blocks (Problem, Architecture, Backend, Authentication, Deployment…). Add only what the project has.
- `contributions` lists what you personally did; it renders as "What I did".
- `status` is `live`, `in-progress` or `archived`. `links.live` and `links.source` are both optional.

## Other content

| What | Where |
| --- | --- |
| Brand, full name, title, hero statement, about copy, email, availability, social links | `src/content/site.ts` |
| Work history | `src/content/experience.ts` |
| Capabilities by layer | `src/content/capabilities.ts` |

`site.brand` (Emshaty) is the header wordmark, the hero, the page titles and the Open Graph site name. `site.name` (the full name) appears in About and in the structured data, where the brand is its `alternateName`. `public/og-image.png` is a static image and has to be re-exported if the name or title changes.

## Environment variables

Copy `.env.example` to `.env.local`. All values are public, browser-side settings.

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Public origin, used for canonical and Open Graph URLs and the sitemap. Set it in production: link previews need absolute image URLs |
| `VITE_EMAIL_USER_ID`, `VITE_EMAIL_SERVICE_ID`, `VITE_EMAIL_TEMPLATE_ID` | EmailJS settings. The contact form appears only when all three are set |

The EmailJS template receives `name`, `email` and `message`. In the EmailJS dashboard, restrict the allowed origins to your domain.

## Moved URLs

`/projects` and `/projects/<slug>` moved to `/work` and `/work/<slug>`. `src/lib/redirects.ts` lists them; `vercel.json` answers them with a permanent 308 (a test keeps the two in step), and the router redirects them during client-side navigation.

## SEO and link previews

This is a single-page app, but crawlers and link-preview bots don't run JavaScript. `build/static-pages.ts` (a small Vite plugin) fills `index.html`'s title, description, canonical, Open Graph and JSON-LD tags from `src/content`, then writes a copy per route (`dist/work/index.html`, `dist/work/<slug>/index.html`) with that page's own tags. It also writes `robots.txt`, and `sitemap.xml` when `VITE_SITE_URL` is set. In the browser, `useDocumentMeta` keeps the same tags in sync during navigation, using the same functions in `src/lib/meta.ts`.

## Deployment

`vercel.json` adds the SPA fallback (so unknown paths still reach the app's 404 page), security headers including a Content Security Policy, and long-term caching for hashed assets. Static files take precedence over the fallback, so each project's HTML is served directly. On another host, configure an equivalent fallback to `index.html`.

## Structure

```
src/
  content/     typed site data: projects, experience, capabilities, site identity and copy
  lib/         project queries and page metadata
  components/  shared UI: header, footer, project presentations, layer strip, gallery
  sections/    home page sections
  pages/       routes: home, work index, case study, not found
  hooks/       document title and meta tags
build/         Vite plugin for per-route HTML, robots.txt and sitemap.xml
scripts/       content validation tests
```
