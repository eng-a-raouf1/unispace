# UniSpace — blue/gold pass, bug fixes, scroll shell

Applied to the blue/gold build (`bg2`). No HTML structure was rewritten; the
design system tokens did most of the work and the rest is a single new section
at the end of `assets/css/unispace.css` (§14).

## Gold is now the reward, not the accent

* `assets/css/tokens.css` — `--accent`, `--link`, `--sh-primary*`, `--sh-accent*`
  and the Bootstrap bridge (`--bs-primary`, `--bs-link-color`,
  `--bs-nav-pills-link-active-bg`, `--bs-focus-ring-color`) all point at the new
  blue scale (`--blue-200…700`). Two new tokens hold the reward:
  `--reward-text` and `--reward-graphic`.
* `assets/css/unispace.css` — every rule that painted gold as an accent (links,
  focus ring, buttons, pills, tabs, badges, avatars, covers, settings cards,
  chat bubbles, post actions, progress, scrollbars, spinners) now paints blue.
* Gold survives on three things only:
  1. the crest + wordmark (`.us-wordmark`, the SVG mark),
  2. the verified badge (`.bi-patch-check-fill`),
  3. one finishing action per screen — login submit, register submit, publish
     post, publish announcement (`unispace.css` §14.3).
* The active top tab is no longer a solid gold pill: it is a surface with blue
  text and a 2px gold underline (`navbar.css`, `unispace.css` §8).
* Unseen story rings stay gold; viewed rings are neutral and the "add" ring is
  blue dashed. No other avatar carries a gold ring.
* Gold text on white was 1.98:1. The only gold that renders as text now is the
  wordmark, at `#7a5406` (6.65:1 on the page). The verified glyph is a non-text
  graphic at `#a9760d` (3.9:1, WCAG needs 3:1).

## Bugs

* **Keystroke path (search + composer).** `updateSearchQuery()` no longer calls
  `renderAll()` and never writes back into the field that fired the event; the
  results list updates per key and the feed re-filters after a 180ms pause. The
  composer has its own input handler that only auto-grows. The chat search is
  debounced instead of rebuilding the whole chat view per key.
  (`feedEvents.js`, `chatEvents.js`)
* **Publish.** The created post is read back and compared with the typed text;
  if they differ the typed text is restored before the success toast, so the
  app can never report success on mangled text. (`feedEvents.js`)
* **Form control error.** `#report-form` is `novalidate` and its required
  select now has a `name`; the profile inputs carry names too. No page logs a
  console error any more (checked on all 8 screens).
* **Group cover.** The group name was inheriting the page ink (navy on navy).
  Cover headings, paragraphs and badges are pinned to white, and the cover has
  its own blue gradient. (`unispace.css` §14.4)
* **Register page.** The preview `<img>` no longer ships `src=""`.
* **Resting vs active.** Post actions rest muted and turn blue when active, so
  a like and a save are unmistakable. (`unispace.css` §12)

## Polish

* Profile header: real cover (layered gradient + weave pattern) and an 88px
  avatar instead of 108px on a bare gradient.
* Mobile: the stories strip fades where it is cut and snaps; the bottom-nav
  unread badge hangs off the icon's inline-end corner instead of sitting on it.
* Admin: KPI tiles carry units ("1,244 طالب", "2 كارنيه"…) with the student
  count as the one emphasis; "إيقاف حساب المستخدم (Suspend)" is Arabic only.
* Birth date: a new `assets/js/modules/dateField.js` renders day / month / year
  selects in Arabic order and keeps an ISO value in the hidden input, replacing
  the native `type="date"` that printed 05/14/2004.

## Scroll shell (ported)

`assets/css/components/scroll-shell.css` + `assets/js/modules/scrollShell.js`
from `unispace-scroll-shell.zip`, wired into every page after `unispace.css`
and before `main.js`. Desktop (>=768px): the top bar slides away while you
scroll down and returns on the first scroll up; both side columns leave with
the page so only the centre column keeps scrolling. The bar never hides while a
dropdown, collapse, dialog or keyboard focus is inside it. Nothing changes on
phones, and the shell does not touch colour, so both themes are unaffected.

---

# Phase 2 — weight, motion, liquid glass

Measured with headless Chrome (puppeteer-core against the system Chrome),
CDP network byte counts, a gzip-enabled static server, 390x844 at DPR 2,
4G emulation (150 ms latency, 1.6 Mbps down) and 4x CPU throttling.

| | before | after |
|---|---|---|
| load | 3593 ms | 2077 ms |
| DOMContentLoaded | 2917 ms | 1858 ms |
| first contentful paint | 1456 ms | 996 ms |
| transfer | 435 KB | 255 KB |
| requests | 51 | 9 |
| elements with backdrop-filter | 55 | 26 |
| desktop load (unthrottled) | 649 ms | 502 ms |

What was actually costing the time, and what changed:

1. **51 requests.** Every module and every stylesheet was its own file, so on
   4G the queue was the cost. `tools/build.mjs` concatenates the 34 modules in
   page order into `assets/dist/unispace.bundle.js` and the 11 stylesheets into
   `assets/dist/unispace.bundle.css`; esbuild minifies both to
   `*.bundle.min.*`, which is what the pages load. Sources stay in the repo.
2. **The icon font, 130 KB** for 2050 glyphs when the app uses 148.
   `assets/fonts/bootstrap-icons-subset.woff2` is 11.5 KB and
   `assets/css/icons-subset.css` is 1.7 KB; both are served locally instead of
   from the CDN.
3. **Fonts.** Cairo was requested at 5 weights and Inter at 5; the UI uses
   three and two.
4. **A 2800 ms splash** gating the page. It is 1400 ms on desktop, 900 ms on
   phones, and it still yields to the first tap or key.
5. **`document.write`** injecting mockData.js mid-head, which blocked the
   parser. It is a normal deferred script now.
6. **`backdrop-filter` on 55 elements.** Blur is the most expensive per-frame
   thing a phone does, and on a static gradient it bought almost nothing. Only
   layers that float over moving content blur now (nav, menus, modals, toasts,
   the dock, the bottom bar): 26 elements, and the rest get their material from
   light rather than filtering.

## Liquid glass

`assets/css/liquid-glass.css` replaces the flat translucent card with the
layered material: a two-stop translucent fill, a specular top edge, an inner
rim, a soft cast shadow, and a diagonal sheen that is masked out of nested
surfaces so a card inside a card never paints the bevel twice. In light theme
the fill is a near-white gradient with a 1px white rim. Text contrast is
unchanged: the contrast audit returns exactly the phase-1 numbers, every text
pair still at or above 4.5:1.

## Motion

Quality over quantity, all transform/opacity, all off under
`prefers-reduced-motion`, and the long ones off on phones:

* cards rise into place, and the feed staggers by child so a list reads as a
  list;
* the active tab underline slides in from its centre;
* the verified badge glints slowly, the way the tassel on the logo moves;
* the one gold action breathes instead of pulsing;
* toasts slide in from the edge, dropdowns unfold;
* pills, icon buttons and bottom-nav items answer the press.

## Not done

* The bundle is minified but not code-split; a route-level split would cut the
  first load further (the i18n dictionary and mock data are most of it).
* 26 blur layers remain. Anything below that starts costing the material.
