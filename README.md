# Multi-site kit

One shared theme, many small websites. Each site is a config file plus a few Markdown pages, and each builds to plain static HTML that can be hosted on its own domain.

The three sites in `sites/` are demo builds with fictional businesses:

| Site | Folder | Look |
| --- | --- | --- |
| Brightwater Dental | `sites/brightwater-dental` | Teal, rounded, soft hero |
| Ember & Oat (cafe) | `sites/ember-oat-coffee` | Warm cream, serif headings |
| Northfield Accounting | `sites/northfield-accounting` | Navy, square corners, bold hero |

## Commands

Requires Node 20 or newer. There are no dependencies to install.

```
npm run dev                      # build everything and preview at http://localhost:4321
npm run build                    # build all sites into dist/
npm run build -- <slug>          # build one site
npm run new -- <slug> "Business Name" <domain>   # start a new site from the template
```

## How a site is put together

```
sites/<slug>/
  site.json      name, domain, colours, fonts, hero, services, hours, contact details
  pages/*.md     one file per page; the file name becomes the URL
  public/        optional images and downloads, copied as-is
```

- **Text on a page:** edit the matching `.md` file.
- **Phone number, hours, prices, services:** edit `site.json`. They update everywhere they appear (header, footer, contact page, home page).
- **Colours and fonts:** edit the `theme` block in `site.json`. Fonts are `sans`, `serif` or `rounded`; the hero is `soft` or `bold`.
- **A new page:** add a `.md` file with a `title`. Give it `nav` and `order` to put it in the menu.
- **A change for every site** (layout, spacing, a new section): edit `theme/layout.mjs` or `theme/base.css` once and rebuild.

Page front matter:

```
---
title: About the practice      (required)
description: Shown under the title and to search engines
nav: About                     (menu label; leave out to keep the page off the menu)
order: 3                       (menu position)
layout: page                   (home, services, contact, or page)
---
```

## What the build does

- Checks each `site.json` for missing fields and stops with a message naming them.
- Checks that every internal link points to a page that exists.
- Writes `sitemap.xml`, `robots.txt`, canonical and social tags, and business structured data for each site.
- Produces one CSS file per site and no JavaScript.

## Deploying

Each folder in `dist/` is a complete site. Point a static host (Netlify, Vercel, Cloudflare Pages, or any web server) at `dist/<slug>` and attach the domain. With the repository connected to the host, the build command is `node build.mjs <slug>` and the output folder is `dist/<slug>`.

The contact form posts to `contact.formAction` in `site.json` if set (for example a Formspree or Netlify Forms endpoint). Without it, the form opens the visitor's email app.
