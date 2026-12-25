// Shared HTML templates. Every site uses these; only content and theme tokens differ.
import { esc } from '../lib/markdown.mjs';

const FONTS = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
  rounded: 'ui-rounded, "Nunito", "Segoe UI", system-ui, sans-serif',
};

// Picks dark or light text for a given background colour.
function inkFor(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.4 ? '#14181f' : '#ffffff';
}

export function themeCss(theme) {
  return `:root {
  --primary: ${theme.primary};
  --primary-ink: ${inkFor(theme.primary)};
  --accent: ${theme.accent};
  --accent-ink: ${inkFor(theme.accent)};
  --bg: ${theme.bg};
  --surface: ${theme.surface};
  --text: ${theme.text};
  --radius: ${theme.radius ?? '10px'};
  --font-heading: ${FONTS[theme.headingFont] ?? FONTS.sans};
  --font-body: ${FONTS[theme.bodyFont] ?? FONTS.sans};
}
`;
}

const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;

function favicon(site) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${site.theme.primary}"/><text x="16" y="22.5" font-size="18" font-weight="700" font-family="sans-serif" text-anchor="middle" fill="${inkFor(site.theme.primary)}">${esc(site.name[0])}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function header(site, page, pages) {
  const links = pages
    .filter((p) => p.nav)
    .map((p) => {
      const current = p.file === page.file ? ' aria-current="page"' : '';
      return `<li><a href="${p.file}"${current}>${esc(p.nav)}</a></li>`;
    })
    .join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">${esc(site.name[0])}</span>${esc(site.name)}</a>
    <nav aria-label="Main"><ul>${links}</ul></nav>
    <a class="btn btn-small" href="${esc(site.cta.href)}">${esc(site.cta.label)}</a>
  </div>
</header>`;
}

function footer(site, pages) {
  const c = site.contact;
  const links = pages
    .filter((p) => p.nav)
    .map((p) => `<li><a href="${p.file}">${esc(p.nav)}</a></li>`)
    .join('');
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-name">${esc(site.name)}</p>
      <p>${esc(site.tagline)}</p>
    </div>
    <div>
      <p class="footer-label">Visit</p>
      <p>${esc(c.address)}</p>
      <p><a href="${telHref(c.phone)}">${esc(c.phone)}</a><br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
    </div>
    <div>
      <p class="footer-label">Pages</p>
      <ul>${links}</ul>
    </div>
  </div>
  <div class="wrap footer-base">© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</div>
</footer>`;
}

function hoursTable(site) {
  const rows = site.hours
    .map(([days, time]) => `<tr><th scope="row">${esc(days)}</th><td>${esc(time)}</td></tr>`)
    .join('');
  return `<table class="hours"><caption>Opening hours</caption><tbody>${rows}</tbody></table>`;
}

function serviceCards(services) {
  return `<ul class="cards">${services
    .map(
      (s) => `<li class="card">
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.text)}</p>
      ${s.price ? `<p class="price">${esc(s.price)}</p>` : ''}
    </li>`
    )
    .join('')}</ul>`;
}

function closing(site) {
  return `<section class="closing">
  <div class="wrap">
    <h2>${esc(site.closing.heading)}</h2>
    <p>${esc(site.closing.text)}</p>
    <a class="btn" href="${esc(site.cta.href)}">${esc(site.cta.label)}</a>
  </div>
</section>`;
}

function pageHead(page) {
  return `<section class="page-head">
  <div class="wrap">
    <h1>${esc(page.title)}</h1>
    ${page.description ? `<p class="lead">${esc(page.description)}</p>` : ''}
  </div>
</section>`;
}

const layouts = {
  home(site, page) {
    const h = site.hero;
    const highlights = site.highlights
      .map((x) => `<li><strong>${esc(x.value)}</strong><span>${esc(x.label)}</span></li>`)
      .join('');
    return `<section class="hero hero-${site.theme.hero ?? 'soft'}">
  <div class="wrap">
    <p class="eyebrow">${esc(h.eyebrow)}</p>
    <h1>${esc(h.heading)}</h1>
    <p class="lead">${esc(h.text)}</p>
    <div class="actions">
      <a class="btn" href="${esc(site.cta.href)}">${esc(site.cta.label)}</a>
      <a class="btn btn-ghost" href="${esc(h.secondary.href)}">${esc(h.secondary.label)}</a>
    </div>
  </div>
</section>
<section class="wrap"><ul class="highlights">${highlights}</ul></section>
<section class="section wrap">
  <div class="section-head">
    <h2>${esc(site.servicesHeading)}</h2>
    <a href="services.html">See everything →</a>
  </div>
  ${serviceCards(site.services.slice(0, 3))}
</section>
<section class="section wrap split">
  <div class="prose">${page.html}</div>
  <aside class="panel">
    ${hoursTable(site)}
    <p>${esc(site.contact.address)}</p>
    <p><a href="${telHref(site.contact.phone)}">${esc(site.contact.phone)}</a></p>
  </aside>
</section>
<section class="section wrap">
  <figure class="quote">
    <blockquote><p>${esc(site.testimonial.quote)}</p></blockquote>
    <figcaption>${esc(site.testimonial.author)}</figcaption>
  </figure>
</section>
${closing(site)}`;
  },

  services(site, page) {
    return `${pageHead(page)}
<section class="section wrap">
  <div class="prose">${page.html}</div>
  ${serviceCards(site.services)}
</section>
${closing(site)}`;
  },

  contact(site, page) {
    const c = site.contact;
    const action = c.formAction
      ? `action="${esc(c.formAction)}" method="post"`
      : `action="mailto:${esc(c.email)}" method="post" enctype="text/plain"`;
    return `${pageHead(page)}
<section class="section wrap split">
  <div>
    <div class="prose">${page.html}</div>
    <form class="form" ${action}>
      <label>Name <input type="text" name="name" autocomplete="name" required></label>
      <label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>Message <textarea name="message" rows="5" required></textarea></label>
      <button class="btn" type="submit">Send message</button>
    </form>
  </div>
  <aside class="panel">
    <h2>Find us</h2>
    <p>${esc(c.address)}</p>
    <p><a href="${telHref(c.phone)}">${esc(c.phone)}</a><br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
    ${hoursTable(site)}
  </aside>
</section>`;
  },

  page(site, page) {
    return `${pageHead(page)}
<section class="section wrap"><div class="prose">${page.html}</div></section>
${closing(site)}`;
  },
};

function structuredData(site) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.name,
    description: site.description,
    url: `https://${site.domain}/`,
    telephone: site.contact.phone,
    email: site.contact.email,
    address: site.contact.address,
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function renderPage(site, page, pages) {
  const isHome = page.file === 'index.html';
  const title = isHome ? `${site.name} | ${site.tagline}` : `${page.title} | ${site.name}`;
  const description = page.description || site.description;
  const url = `https://${site.domain}/${isHome ? '' : page.file}`;
  const body = (layouts[page.layout] ?? layouts.page)(site, page);
  return `<!doctype html>
<html lang="${esc(site.lang ?? 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<link rel="icon" href="${favicon(site)}">
<link rel="stylesheet" href="assets/site.css">
${isHome ? `<script type="application/ld+json">${structuredData(site)}</script>` : ''}
</head>
<body>
${header(site, page, pages)}
<main id="main">
${body}
</main>
${footer(site, pages)}
</body>
</html>
`;
}

// Local preview page listing every built site. Not deployed anywhere.
export function renderIndex(sites) {
  const items = sites
    .map(
      (s) => `<li><a href="${s.slug}/index.html">
      <span class="swatch" style="background:${s.theme.primary}"></span>
      <strong>${esc(s.name)}</strong><span>${esc(s.domain)}</span></a></li>`
    )
    .join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Site previews</title>
<style>
body{font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1.25rem;color:#14181f;background:#f6f7f9}
h1{font-size:1.5rem}p{color:#5b6472}
ul{list-style:none;padding:0;display:grid;gap:.75rem}
a{display:grid;grid-template-columns:auto 1fr auto;gap:.9rem;align-items:center;padding:1rem 1.1rem;background:#fff;border:1px solid #dfe3e8;border-radius:10px;color:inherit;text-decoration:none}
a:hover{border-color:#14181f}
a span:last-child{color:#5b6472;font-size:.9rem}
.swatch{width:1.5rem;height:1.5rem;border-radius:6px}
</style></head>
<body><h1>Site previews</h1><p>${sites.length} sites built from one shared theme.</p><ul>${items}</ul></body></html>
`;
}
