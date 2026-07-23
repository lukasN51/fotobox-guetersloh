# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing website for **PixelBox GT**, a photo booth (Fotobox) rental business serving Gütersloh and surrounding areas in Germany. It is a plain static site — no build system, no package manager, no dependencies, no tests. All content is in **German**; keep it that way (informal "du" tone throughout).

Hosted on **GitHub Pages** with the custom domain `pixelbox-gt.service-ln.de` (see `CNAME` — do not remove or change this file). Pushing to `main` deploys the live site.

## Development

There are no build, lint, or test commands. To preview locally, serve the directory over HTTP (required so `fetch()` of the availability JSON works — opening `index.html` via `file://` will not load it):

```bash
python3 -m http.server 8000
```

## Structure and how the pieces fit together

- `index.html` — the entire landing page (hero, packages/pricing, process steps, gallery, service area, testimonials, FAQ, contact form). Also carries all SEO: meta tags, Open Graph, and a JSON-LD `LocalBusiness` block in `<head>`.
- `js/main.js` — all JavaScript: mobile nav toggle, decorative photo-booth flash animation, package-button → form prefill, the availability calendar, and AJAX form submission.
- `css/style.css` — single stylesheet. Design tokens (brand colors, fonts, radius, shadow) are CSS custom properties in `:root`; use them instead of hardcoding values. Fonts are Google Fonts: Poppins (body) and Caveat (handwritten accents).
- `data/belegte-termine.json` — list of booked dates (`JJJJ-MM-TT` strings). **Maintained by hand by the site owner** — this is the intended editing workflow for marking dates as booked; do not replace it with anything requiring code changes or a backend. The calendar in `js/main.js` fetches it and shows those dates as "ausgebucht" (falls back to all-free if the fetch fails).
- `impressum.html` / `datenschutz.html` — legally required pages (Impressum, privacy policy). They contain real business data; only change on explicit request.
- `robots.txt` / `sitemap.xml` — update `sitemap.xml` when adding pages.

## Key conventions and constraints

- **Contact form** posts to Formspree (`https://formspree.io/f/xjgqzyzo`) via AJAX in `js/main.js` — there is no backend. Don't change the form's `action` or field `name`s without reason; they define what arrives in the inquiry emails.
- **Pricing appears in three places** that must stay in sync: the JSON-LD offers in `index.html` `<head>`, the pricing cards in the `#pakete` section, and the `<select id="paket">` options in the contact form. Packages: Basic 249 €, Party 349 €, Hochzeit 449 €.
- All imagery is **inline SVG** (illustrations, favicon) — there are no image files. Keep new visuals dependency-free.
- No frameworks or npm packages: vanilla HTML/CSS/JS only. JavaScript is progressive enhancement — every feature in `main.js` null-checks its DOM elements so pages without those elements (impressum, datenschutz) work with the same script.
- Secondary pages reuse the same header/footer markup and stylesheet as `index.html`; there is no templating, so shared changes must be applied to each HTML file.
- Commit messages in this repo are written in German.
