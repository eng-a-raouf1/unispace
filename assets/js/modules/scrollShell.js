/* =========================================================
   UniSpace Scroll Shell
   ---------------------------------------------------------
   Desktop only (>=768px). Slides the top bar out of view while the
   reader scrolls down and brings it straight back on the first
   upward scroll, the way Facebook's desktop shell behaves. The side
   columns are sticky: they scroll with the page like the posts do, and
   each one stops and holds as soon as the end of its own content is on
   screen. Only the centre column keeps moving after that.

   The bar never hides while it is busy: an open dropdown, an open
   collapse, keyboard focus inside it, or a dialog on top of the page
   all keep it on screen. Nothing here runs on phones, where the
   sticky bar and the bottom navigation stay as they are.
   ========================================================= */

window.StudentHub = window.StudentHub || {};
window.StudentHub.Modules = window.StudentHub.Modules || {};

window.StudentHub.Modules.ScrollShell = (() => {
  "use strict";

  const DESKTOP_QUERY = "(min-width: 768px)";
  const HIDE_AFTER = 120; // let the feed move a little before the bar goes
  const FLIP_DELTA = 8; // travel needed before a direction change counts
  const SHOW_NEAR_TOP = 40; // always visible this close to the top

  const root = document.documentElement;
  const media = window.matchMedia(DESKTOP_QUERY);

  let lastY = 0;
  let frame = 0;
  let hidden = false;

  function navEl() {
    return document.getElementById("main-navbar");
  }

  function barIsBusy() {
    const nav = navEl();
    if (!nav) return true;
    if (nav.querySelector(".dropdown-menu.show, .navbar-collapse.show")) return true;
    if (document.querySelector(".offcanvas.show, .modal.show")) return true;
    return nav.contains(document.activeElement);
  }

  function setHidden(next) {
    if (next === hidden) return;
    hidden = next;
    root.classList.toggle("sh-nav-hidden", hidden);
  }

  function reveal() {
    setHidden(false);
  }

  function onScroll() {
    if (!media.matches || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      const y = Math.max(0, window.scrollY || 0);

      if (y <= SHOW_NEAR_TOP) {
        lastY = y;
        reveal();
        return;
      }

      const delta = y - lastY;
      if (Math.abs(delta) < FLIP_DELTA) return;
      lastY = y;

      if (delta > 0) {
        if (y > HIDE_AFTER && !barIsBusy()) setHidden(true);
      } else {
        reveal();
      }
    });
  }

  function onFocusIn(event) {
    if (navEl()?.contains(event.target)) reveal();
  }

  function onDocumentClick(event) {
    const nav = navEl();
    if (nav && nav.contains(event.target)) reveal();
  }

  /* How far a column may travel before it holds.
     Short column: pin just under the bar (84px). Tall column: it keeps
     scrolling until its bottom edge is 24px above the fold, then holds -
     so the end of its content is always reachable without giving the
     column its own scroll box. */
  const PIN_TOP = 84;
  const BOTTOM_GAP = 24;

  function layoutColumns() {
    if (!media.matches) return;
    const vh = window.innerHeight || 0;
    document.querySelectorAll(".sh-sticky-col").forEach((col) => {
      const h = col.offsetHeight;
      if (!h || !vh) return;
      const travel = Math.min(PIN_TOP, Math.round(vh - h - BOTTOM_GAP));
      col.style.setProperty("--sh-col-top", travel + "px");
    });
  }

  let colObserver = null;

  function watchColumns() {
    layoutColumns();
    if (typeof ResizeObserver !== "function") return;
    if (colObserver) colObserver.disconnect();
    colObserver = new ResizeObserver(layoutColumns);
    document.querySelectorAll(".sh-sticky-col").forEach((col) => colObserver.observe(col));
    const row = document.getElementById("feed-left-sidebar")?.parentElement;
    if (row) colObserver.observe(row);
  }

  function applyMode() {
    if (media.matches) {
      root.classList.add("sh-scroll-shell");
      lastY = Math.max(0, window.scrollY || 0);
    } else {
      root.classList.remove("sh-scroll-shell");
      setHidden(false);
    }
    layoutColumns();
  }

  function init() {
    // The shared navbar is rendered by the layout module on the same
    // DOMContentLoaded tick, so the shell binds first and finds the bar
    // lazily; nothing here waits for it to exist.
    applyMode();
    lastY = Math.max(0, window.scrollY || 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("click", onDocumentClick);
    if (media.addEventListener) {
      media.addEventListener("change", applyMode);
    } else if (media.addListener) {
      media.addListener(applyMode);
    }
    window.addEventListener("resize", layoutColumns, { passive: true });
    // The feed renders after this module binds, so the columns are
    // measured again once they exist (and the ResizeObserver picks up
    // every later change in their height).
    window.setTimeout(watchColumns, 0);
    window.setTimeout(watchColumns, 900);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  return {
    reveal,
    reset: () => {
      lastY = Math.max(0, window.scrollY || 0);
      reveal();
    }
  };
})();
