# README-RESTYLE — UniSpace (green-glass restyle of StudentHub-UI)

This folder is the restyled project: same pages, same routes, same functionality — new design system.
Nothing in the old `StudentHub-UI` repo or its GitHub Pages site was touched.

Reference design system: `UniSpace-style-brief.md` (tokens, glass recipe, splash timeline, logo rules).

---

## What changed

**1. Palette → deep teal + mint (brief §2–3)**
`assets/css/tokens.css` is rewritten around the brief's tokens: `--navy-900 … --gold-200`, `--page`,
semantic `--bg / --surface / --surface-border / --text / --text-muted / --text-faint / --accent / --link`,
shape (`--r-card 26px`, `--r-control 14px`, `--r-pill`), elevation and motion.
The old `--sh-*` variable names are kept as **aliases to the new palette**, so every existing component
stylesheet recolours without a rewrite. The Bootstrap bridge (`--bs-primary`, `--bs-body-*`,
`--bs-dropdown-*`, `--bs-modal-bg`, …) is remapped for both modes.
Blue and gold are gone; every brand hue in the new CSS is a token.

**2. Glass surfaces (brief §4)**
New file `assets/css/unispace.css`, loaded last on every page. It adds:
- the page gradient plus two fixed, blurred colour blobs behind the content (this is what makes the
  cards read as glass, not flat panels);
- `.card` / `.sh-card` / `.glass` → `rgba(255,255,255,.115)` dark, `.52` light, 34px blur + 180% saturate,
  bright 1px edge, inner top highlight, 26px radius;
- the same language for the navbar, dropdowns, modals, offcanvas, toasts, alerts, tables, list groups,
  the messenger, stories, the floating chat dock and the mobile bottom nav;
- the brief's button/input/label/badge/divider specs, mint focus rings (3px @ 22% + 1px mint border),
  logical properties only (`inset-inline-*`, `margin-inline-*`, `border-start-*-radius`), so one
  stylesheet serves RTL and LTR.

**3. Logo (brief §5)**
The cap is inlined as SVG (not an `<img>`, so the tassel can animate): `assets/js/core/brand.js`
exposes `StudentHub.Brand.logo()`, used by the navbar in `assets/js/modules/layout.js`.
One geometry, two colourways switched by CSS: white cap on dark, deep-teal cap on light.
The `<g class="us-tassel">` is pinned at `80 40` and swings ±8° every 3.6s (stops under
`prefers-reduced-motion`). No square tile anywhere. Also shipped as files:
`assets/img/logo-dark.svg`, `assets/img/logo-light.svg`, `assets/img/favicon.svg` (cap only, no tile —
the favicon is now a real file instead of a data-URI).

**4. Boot splash (brief §6)**
`assets/css/splash.css` + `assets/js/core/splash.js`, with static markup in every page right after
`<body>` so it paints before any app JS and covers the cold-load flash. It runs once per app open:
it shows on a direct open, on refresh, and on a hard link, and it does **not** replay when you click from
one page of the site to another (that is an internal navigation). `?splash=1` forces it, `?splash=0` skips
it. The app mounts behind it, it fades at 2800ms over 320ms and is removed from the DOM. Tap/click/Esc/Enter/Space skips it.
Full timeline from the brief: cap rise (easeOutBack, blur 11→0), glow, conic ring, wordmark stagger with
the mint shimmer on "Space", tagline tracking settle, mint rule, 12 dust particles.
`prefers-reduced-motion` → finished frame for 600ms then a 200ms fade, no swing, no particles.
It follows the saved theme because the theme attribute is set pre-paint in `boot-guard.js`.

**5. Both themes, both languages, on every page**
Dark is now the default on a first visit (`data-bs-theme="dark"`, `data-theme="dark"` on `<html>`);
`boot-guard.js` and `themeLanguage.applyTheme()` keep `data-theme` in sync with `data-bs-theme` so the
brief's selectors and Bootstrap's agree. Both header toggles are untouched in behaviour: language
(English / العربية, sets `lang` + `dir`, swaps the Bootstrap RTL/LTR stylesheet) and theme
(sun/moon). Both persist in `localStorage` (`sh_theme`, `sh_lang`) and are restored before first paint.
Arabic keeps Cairo with `letter-spacing: 0` and `line-height: 1.7`; English keeps Inter.

**6. Rebrand to UniSpace**
Visible copy now says UniSpace: page titles, meta, `i18n.js` strings, mock data, admin console title.
Internal namespaces (`window.StudentHub`, `sh_*` storage keys, service names) are untouched — this is a
restyle, not a rewrite, and renaming them would risk behaviour.

**7. `design-system.html`**
Rebuilt as the UniSpace reference: the new tokens, type scale, components, spacing and radius, with a
working theme + language toggle in its own header.

**8. Demo data**
`avatarColor` values in `mock-data` were remapped from violet/blue/gold to the teal-mint family so demo
avatars don't break the palette. Story "add" ring and every other gold accent is mint now.

**9. Housekeeping**
- `package.json` renamed to `unispace-ui` (name, description, repo, homepage).
- `.nojekyll` added so GitHub Pages serves the files as-is.
- Prettier was already failing on 13 files in the original repo; they are formatted now, so
  `npm run format:check` passes. No behaviour changed.
- The Playwright spec in `tests/` still targets the old markup/IDs; it was written against the previous
  build. If the CI Playwright job complains, that predates this restyle.

---

## Files added

```
assets/css/unispace.css     the glass layer (loaded last on every page)
assets/css/splash.css       boot splash
assets/js/core/splash.js    boot splash timeline, skip, reduced motion
assets/js/core/brand.js     the cap mark as inline SVG (tassel animates)
assets/img/logo-dark.svg    white cap, mint tassel
assets/img/logo-light.svg   deep-teal cap, mint tassel
assets/img/favicon.svg      cap only, no tile
README-RESTYLE.md           this file
.nojekyll
```

Files changed: `assets/css/tokens.css` (rewritten), all 7 HTML pages (splash, logo lockup, favicon,
dark default, stylesheet/script links, rebrand), `assets/js/modules/layout.js` (brand lockup),
`assets/js/core/boot-guard.js` + `assets/js/modules/themeLanguage.js` (`data-theme` sync),
`assets/js/core/i18n.js` + `assets/js/data/mockData.js` + `assets/js/core/ui-utils.js` (copy + avatar
colours), `design-system.html` (rebuilt), `package.json`.

---

## Preview locally

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000/login.html
```

Handy query flags (dev/`*.github.io`/`file:` only):

| flag | effect |
| --- | --- |
| `?preview=1` | skip the route/role guard, render the dashboard/admin without logging in |
| `?theme=dark` / `?theme=light` | force a mode for that load |
| `?lang=ar` / `?lang=en` | force a language for that load |
| `?splash=0` / `?splash=1` | skip the boot splash / force it |

The splash plays on a direct load or refresh; it is skipped on internal link clicks (use `?splash=1` to
force it) and disabled entirely with `?splash=0`.

---

## Publish it (new repo, old one untouched)

Create an **empty** repo named `unispace` on GitHub first (no README, no .gitignore), then:

```bash
cd unispace
git init -b main
git add .
git commit -m "UniSpace: green-glass restyle (tokens, glass components, splash, logo)"
git remote add origin https://github.com/eng-a-raouf1/unispace.git
git push -u origin main
```

Turn on Pages: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save**.
Live in a minute or two at:

```
https://eng-a-raouf1.github.io/unispace/
```

Pages URLs are case-sensitive and directory-based, so open the pages directly if you want to check each one:
`/unispace/login.html`, `/unispace/register.html`, `/unispace/forgot-password.html`,
`/unispace/verification-status.html`, `/unispace/admin.html`, `/unispace/design-system.html`.

If you'd rather commit in the brief's order (tokens → components → screens), commit the folders in that
sequence instead of one commit; the result is the same.

---

## Known limits

- The pages still pull Bootstrap 5.3.3, Bootstrap Icons and the Cairo/Inter fonts from jsDelivr/Google
  Fonts, exactly as before — first paint needs a connection.
- Real photographs (avatars, covers, attachments) come from the mock data; the restyle only sets their
  frames and fallback colours.
- `prefers-reduced-motion` is honoured by the splash and the tassel; the older in-app micro-animations in
  `animations.css` are unchanged from the previous build.
