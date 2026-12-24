# UniSpace Design System & Developer Handoff

## 1. Color Tokens (`assets/css/tokens.css`)

The palette is the UniSpace green-glass system: deep teal, mint and a pale page tint.
Every component reads these tokens, so recolouring the product means editing one file.

### Brand ramp

| Token | Value | Usage |
|---|---|---|
| `--teal-900` | `#04191A` | Deepest background, dark-mode page floor |
| `--teal-800` | `#072A2B` | Dark surfaces, menus |
| `--teal-700` | `#0B3B3D` | Primary brand teal, light-mode text |
| `--teal-600` | `#0E4F49` | Gradients, hover fills |
| `--teal-500` | `#17786A` | Secondary brand teal |
| `--mint-600` | `#0F9C8C` | Hover states on mint |
| `--mint-500` | `#18B9A6` | Accent, primary buttons, active states (`--bs-primary`) |
| `--mint-400` | `#2FD0BC` | Links and icons on dark surfaces |
| `--mint-300` | `#7FE3D2` | Bright accent, dark-mode focus ring |
| `--mint-200` | `#CFFAF2` | Soft mint text on teal |
| `--page` | `#EFF5F5` | Light-mode page tint |
| `--danger-500` | `#FF5D72` | Destructive actions and errors |
| `--ink-on-light` | `#0B6F63` | Text accent on light surfaces |

### Semantic surfaces

| Token | Dark (default) | Light (`data-bs-theme="light"`) |
|---|---|---|
| `--surface` | `rgba(255,255,255,.115)` | `rgba(255,255,255,.52)` |
| `--surface-strong` | `rgba(255,255,255,.16)` | `rgba(255,255,255,.62)` |
| `--surface-border` | `rgba(255,255,255,.26)` | `rgba(255,255,255,.95)` |
| `--input-bg` | `rgba(255,255,255,.06)` | `rgba(255,255,255,.75)` |
| `--text` | `#E8F6F2` | `#0B3B3D` |
| `--text-muted` | `#8FC6BD` | `#4E7A74` |
| `--text-faint` | `#6E9A94` | `#7A9E98` |
| `--accent` | `--mint-500` | `--mint-500` |
| `--link` | `--mint-400` | `#0F8C7C` |

Legacy `--sh-*` names (`--sh-primary`, `--sh-accent`, `--sh-gradient`, `--sh-bg-light`,
`--sh-surface-*`, `--sh-ink-*`, …) are kept as aliases pointing at these values, so older
component rules recolour without a rewrite. `--sh-gold-gradient` now resolves to the mint
gradient and is only a historical name.

The Bootstrap bridge (`--bs-primary`, `--bs-body-*`, `--bs-dropdown-*`, `--bs-modal-bg`,
`--bs-table-*`, `--bs-focus-ring-color`, …) is remapped in both modes, so stock Bootstrap
components inherit the brand without per-component overrides.

---

## 2. Typography (`assets/css/styles.css`)

- **Arabic (RTL, `html[dir="rtl"]`)**: `"Cairo", system-ui, -apple-system, sans-serif` (weights: 400, 500, 600, 700, 800)
- **English (LTR, `html[dir="ltr"]`)**: `"Inter", system-ui, -apple-system, sans-serif` (weights: 400, 500, 600, 700, 800)
- **Utility Sizes**:
  - `.small` — `0.875rem` (`14px`)
  - `.x-small` — `0.75rem` (`12px`)

---

## 3. Spacing, Layout & Breakpoints

- **Container**: Bootstrap `.container-xxl` (`max-width: 1320px`)
- **Responsive Breakpoints**:
  - Mobile (`< 576px`): Single-column feed, fixed bottom tab bar (`.sh-bottom-nav`), search offcanvas sheet (`.sh-search-sheet`), 62px bottom clearance.
  - Tablet (`768px – 991px`): Two-column layout (Left sidebar + Feed).
  - Desktop (`≥ 1200px`): Three-column layout (Left sidebar + Center feed + Right announcements/friends sidebar, sticky `.sh-sticky-col`).
- **Spacing Scale**: `4px` (`p-1`), `8px` (`p-2`), `16px` (`p-3`), `24px` (`p-4`), `48px` (`p-5`).

---

## 4. Component Class Reference

| Component | Real CSS Classes | Dimensions / Radii / Notes |
|---|---|---|
| **Navbar** | `.sh-navbar`, `.sh-navbar-inner`, `.sh-icon-btn`, `.sh-nav-divider` | `min-height: 60px`, `.sh-icon-btn` `40px × 40px` (`34px` on `<576px`), `1px` vertical divider |
| **Bottom Nav (Mobile)** | `.sh-bottom-nav`, `.sh-bottom-nav-item`, `.sh-bottom-nav-item.active` | Fixed bottom, `z-index: 1030`, mint top dot indicator |
| **Cards** | `.sh-card`, `.sh-sticky-col` | `border-radius: 0.95rem`, `1px` border |
| **Buttons** | `.btn-primary`, `.btn-outline-primary`, `.btn-warning`, `.btn-outline-secondary` | `.btn-primary` uses `--sh-gradient` + `1px` mint-tinted border |
| **Filter Pills** | `.sh-filter-pills`, `.sh-pill`, `.sh-pill.active` | Horizontal `scroll-snap`, `border-radius: 9999px`, edge `mask-image` fade |
| **Avatars** | `.sh-avatar`, `.sh-avatar-xs`, `.sh-avatar-sm`, `.sh-avatar-md`, `.sh-avatar-lg`, `.sh-avatar-ring` | `xs: 24px`, `sm: 32px`, `md: 40px`, `lg: 68px` |
| **Stories** | `.sh-stories-scroll`, `.sh-story-card`, `.sh-story-card-owner`, `.sh-story-ring`, `.sh-story-ring-unseen`, `.sh-story-inner` | Outer ring `64px × 64px`, inner `58px × 58px`, owner card transparent with mint ring glow |
| **Post Card** | `.sh-post-media`, `.sh-post-chip`, `.sh-react-btn`, `.sh-reaction-dock` | Media `max-height: 440px`, `border-radius: 0.75rem` |
| **Messenger** | `.sh-split-chat-card`, `.sh-chat-msg`, `.sh-voice-player`, `.sh-voice-timer`, `.sh-mini-chat-win` | `.sh-voice-timer` uses `tabular-nums` & `white-space: nowrap` |
| **Focus Ring** | `:focus-visible` | `2px solid var(--sh-accent)` (`--sh-accent-bright` in dark mode), `outline-offset: 2px` |
