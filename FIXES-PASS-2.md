# UniSpace — fix pass (admin bundle, texts, mobile, preview lock)

Second pass over the blue/gold build. Each item below is what was broken, what
changed, and how to see it work.

## 1. The admin console was empty

`tools/build.mjs` never bundled `adminService.js`, `admin.js`, `adminEvents.js`
or `resetService.js`, so `StudentHub.Modules.Admin` did not exist and
`renderAdminView()` was never called: the tabs rendered, the KPI row stayed
empty and every table body had no rows.

- All four files are now in the build list, in load order (services after
  `authService`/`chatService`, `admin.js` before `adminEvents.js`, both before
  `main.js`).
- The build also writes `assets/dist/unispace.bundle.min.js` / `.min.css` now.
  The pages load the `.min` pair, so before this the build output and the
  shipped bundle could silently disagree. Minification uses `terser` when it is
  installed (`npm install`) and falls back to a whitespace-only pass otherwise.

Verify: sign in as `admin@cu.edu.eg` (demo button) → the console shows
1,244 students, 2 IDs waiting, 1 open report, 4 groups, and the four ID-card
rows with approve / reject / inspect actions.

## 2. `rejection_reason` printed on the rejected-student page

`verifRejectionReasonLabel` was literally `"سبب الرفض (rejection_reason):"` in
both dictionaries, so the raw key showed up in the label. The label is now
`"سبب الرفض:"` / `"Rejection reason:"` and the reason text follows it.

## 3. Forgot-password reported success it never had

`Services.Reset` was undefined (module not bundled), so the submit handler threw
and the page could not tell the reader anything useful. `resetService.js` is now
bundled, and both handlers check the service and the result before claiming
anything:

- request: the "we sent you a link" card only appears when the call returned ok;
  a failure shows a red message and leaves the form as it was.
- confirm: a success toast and the redirect only happen on a real result;
  otherwise the error is shown.
- The "simulate the reset link" button is mock-mode only.

Verify: `forgot-password.html` → any demo email → the confirmation card, the
mock link, a new password, then sign in with that password.

## 4. Mobile login: bare password field, empty top bar

- The password row is an `.input-group` (field + reveal button). Each half drew
  its own hairline box, so on a phone it read as a line with no border. The group
  is now the single bordered control and its children are borderless
  (`unispace.css` §15.1). The label was already in the markup and stays.
- Language, theme and the account action were inside the collapsed menu, and on
  the login page that menu had nothing in it. On the auth pages they now render
  in the top bar itself (`layout.js`), with the account button shrinking to its
  icon on narrow screens (§15.6). The empty hamburger is gone from those pages.

## 5. Search: two clear buttons, overlay left open

- `input[type="search"]` gets the browser's own clear button next to the app's,
  so a field showed two X's. The native one is hidden (§15.2). The rules are
  split per pseudo-element on purpose: one unsupported `::-ms-clear` in a shared
  selector list would invalidate the whole rule.
- Clicking a group result left the query in the field, and the overlay re-opens
  on focus, so it reappeared over the group page. Result clicks now reset the
  search (input, category and overlay) before navigating, and a tab switch
  closes the overlay (`search.js`).

## 6. `?preview=1` worked on a public host

`boot-guard.js` treated `*.github.io` and `*.local` as "development", and
preview mode turns off every role check — so `admin.html?preview=1` opened the
console on the published site without signing in. The check is now
localhost-only: `localhost`, `127.0.0.1`, `0.0.0.0`, `[::1]`, `*.localhost` and
`file:`. On any other host `?preview=1` is inert and the normal sign-in guard
applies.

Verify: serve the site on any non-localhost name and open
`admin.html?preview=1` → you land on `login.html`.

## 7. Seeded accounts all used `123456`

Every mock account carried the SHA-256 of `123456`. Each now has its own
random 20-character password, stored only as a hash; the plaintexts are not in
the repository. The mock database key moved to `sh_mock_db_v5` so a browser
holding the old seed does not keep the old hashes.

The demo buttons still work: they no longer type a password into the form, they
call `Auth.loginAsDemo()`, which only exists on the mock dataset and returns an
error on a live-API build. Anyone who wants a typed password can set one through
forgot-password.

## Made findable for a walkthrough

- **Demo sign-in**: the login card now ends with a "Ready-made demo accounts"
  disclosure (five roles, admin included). It is folded so the form still reads
  as a normal login, `?demo=1` opens it, and it is removed entirely on a
  live-API build. It used to appear only with `?demo=1`.
- **Empty / loading / error states**: a small "Demo states" switcher sits at the
  bottom of the feed on mock builds, with Normal / Loading / Empty / Error.
  `?preview=1&state=…` still works. Never rendered on a live build.

## Known limits

- All of this is still client-side demo behaviour over mock data. The admin
  console, the preview flag and the demo sign-in are UX affordances; the backend
  must enforce roles on every `/admin/*` endpoint (the handoff note in
  `adminService.js` and `admin.html` still applies).
- The bundle is minified with `terser` when installed. Without `node_modules`
  the build writes a whitespace-only `.min.js`; it works, it is just larger.
