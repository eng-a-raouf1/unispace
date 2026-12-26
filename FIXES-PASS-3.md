# Fix pass 3 — the nine defects from the phone walkthrough

Reviewed at 390x844 (RTL Arabic, DPR 2) and on desktop.

## Mobile layout

1. **Top bar was two rows.** `.sh-navbar-inner` wraps as soon as its contents
   pass the viewport width, so the brand dropped to one line and the controls
   to the next (reproduced at 320px: a 97px bar). On phones the icon buttons
   are 36px (32px under 340px), the gaps are tighter, the brand is allowed to
   shrink and truncate instead of wrapping, and the bar keeps one 58px row
   down to 320px.
2. **Composer footer was two rows.** A phone rule forced `flex-wrap: wrap`
   with 44px tools, so the tools took one line and the two chips the next,
   with an empty band between them. One row now: 32px tools grouped together,
   both chips sharing the rest. The chips also lost the 2rem end padding that
   `.form-select-sm` reserves for a picker arrow the design hides.
3. **Admin console on a phone** is rebuilt for the width: hero stacked and
   start-aligned, KPIs as a 2x2 of compact even cards, tabs as one
   horizontally scrollable row, and every table row rendered as its own card
   with `data-label` field names (the five-column tables did not fit).
4. **Chat "online now" boxes.** The pills inherited a glass surface
   (`background: var(--surface); border: 1px solid`) from a generic rule,
   which drew a box around every avatar. The pills are flat; only hover paints.
5. **Duplicate chat icon.** `syncAuthUI()` toggles `.d-none` on
   `.sh-auth-only`, which stripped the `d-none` from `#nav-msg-wrap` and put
   the desktop-only messages icon on every phone screen, next to the bottom
   bar's chat entry. The messages icon is now media-hidden below 576px.

## Emoji

6. Emoji were drawn by whatever text face claimed the codepoint first — the
   feed's emoji came from Noto Sans Symbols2 and the picker's from DejaVu Sans
   (monochrome outlines), with empty boxes where neither had the glyph. A
   single `@font-face` alias, `UniSpace Color Emoji`, is declared over the
   local colour-emoji families, scoped by `unicode-range` to emoji codepoints
   only, and placed first in `--us-font`; `font-variant-emoji: emoji` is set on
   every emoji surface (composer, comments, chat, picker, reactions, toasts,
   static text). The `unicode-range` matters: unscoped, Noto Color Emoji also
   claims ASCII digits and spaces out numbers and dates.

## Forms and menus

7. **Registration field mapping.** Fields had no `name` and only generic
   `autocomplete` tokens, so browser autofill guessed from the label text and
   dropped a phone number into "الكلية والفرقة" and a personal mailbox into
   "البريد الجامعي". Every field now carries its own `name` and an explicit
   non-standard `autocomplete` token, and submit rejects a phone-like or
   email-like faculty value and a personal-domain email, in Arabic and English.
8. **Menu duplicates.** The avatar menu repeated Profile and Settings (both
   already in the tab bar and the bottom bar) and carried its own sign-out. It
   now holds the name header, Edit profile and ID-card status; sign-out lives
   in Settings → Privacy → session control.
9. **Menu glass.** Dropdowns, the search dropdown and the emoji popover go to
   `rgba(8,42,43,0.98)` dark / `rgba(252,255,254,0.98)` light, keeping the
   border, blur and shadow, so content behind a menu is no longer readable
   through it.

## Build

`tools/build.mjs` regenerates `assets/dist/unispace.bundle{,.min}.{css,js}`
from `assets/css` and `assets/js`; the shipped bundle was byte-identical when
regenerated from the untouched sources.
