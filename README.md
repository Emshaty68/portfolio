# Portfolio

Personal site for Mohamed Khaled, full stack web developer. React 18, TypeScript, React Router 7, Tailwind CSS 4 and Vite 6.

## Commands

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
npm test           # validate project content (slugs, images, links)
```

Requires Node 22.18 or newer (`npm test` relies on Node's built-in TypeScript type stripping).

## Adding a project

1. Export screenshots as WebP, about 1600px wide, into `public/images/projects/<slug>/`.
2. Add an entry to `src/content/projects.ts`. The `Project` type in `src/content/types.ts` documents every field; most are optional.
3. Run `npm test`.

That's it: the home page, `/projects`, the project page at `/projects/<slug>`, the "Used in" links in the capabilities section and the "Next project" link all come from that one entry.

- `featured: true` gives a project the large presentation on the home page. Leave it off for the compact list.
- `layers` says which parts of the application you worked on (`interface`, `state`, `api`, `data`, `auth`, `delivery`). It connects the project to the capabilities section.
- `sections` holds optional case-study blocks (Problem, Architecture, Backend, Authentication, Deployment…). Add only what the project has.
- `status` can be `live`, `in-progress` or `archived`.

## Other content

| What | Where |
| --- | --- |
| Name, headline, intro, availability, social links, résumé | `src/content/site.ts` |
| Work history | `src/content/experience.ts` |
| Capabilities by layer | `src/content/capabilities.ts` |
| About text | `src/sections/About.tsx` |

### Résumé

`site.resume.viewUrl` links to the online version. To offer a PDF download as well, put the file in `public/resume/` and set `site.resume.pdf` to its path, e.g. `"/resume/mohamed-khaled-resume.pdf"`.

## Environment variables

Copy `.env.example` to `.env.local`. All values are public, browser-side settings.

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Public origin, used for canonical and Open Graph URLs |
| `VITE_RECIPIENT_EMAIL` | Email address shown in the contact section |
| `VITE_EMAIL_USER_ID`, `VITE_EMAIL_SERVICE_ID`, `VITE_EMAIL_TEMPLATE_ID` | EmailJS settings. The contact form appears only when all three are set |

The EmailJS template receives `name`, `email` and `message`. In the EmailJS dashboard, restrict the allowed origins to your domain.

## Deployment

`vercel.json` adds the SPA rewrite (so `/projects/<slug>` works on refresh), security headers including a Content Security Policy, and long-term caching for hashed assets. On another host, configure an equivalent fallback to `index.html`.

## Structure

```
src/
  content/     typed site data: projects, experience, capabilities, site settings
  lib/         helpers for querying projects
  components/  shared UI: header, footer, project presentations, gallery
  sections/    home page sections
  pages/       routes: home, projects, project detail, not found
  hooks/       document title and meta tags
scripts/       content validation tests
```
