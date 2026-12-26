/* =========================================================
   Demo Tools: the loading / empty / error state switcher
   ---------------------------------------------------------
   The states exist so a reviewer can see how the feed behaves
   while data is loading, when there is nothing to show, and
   when the request fails. They used to be reachable only by
   typing ?preview=1&state=... into the address bar, which
   nobody does during a walkthrough.

   This is a demo affordance, so it only renders when the app
   is running on mock data (the local/dev/demo build). A real
   build against the live API never shows it.
   ========================================================= */

window.StudentHub = window.StudentHub || {};
window.StudentHub.Modules = window.StudentHub.Modules || {};

window.StudentHub.Modules.DemoTools = (() => {
  "use strict";

  const { Config, Store, UI } = window.StudentHub;

  const OPTIONS = [
    { key: "normal", labelKey: "demoStateNormal", icon: "bi-collection-fill" },
    { key: "loading", labelKey: "demoStateLoading", icon: "bi-hourglass-split" },
    { key: "empty", labelKey: "demoStateEmpty", icon: "bi-inbox" },
    { key: "error", labelKey: "demoStateError", icon: "bi-wifi-off" }
  ];

  function isEnabled() {
    return Boolean(Config?.USE_MOCK_API) || Boolean(window.StudentHub.Guard?.isPreviewMode?.());
  }

  function currentKey() {
    return Store.state.previewState || "normal";
  }

  function paintActive() {
    const active = currentKey();
    document.querySelectorAll("#sh-demo-states [data-demo-state]").forEach((btn) => {
      const on = btn.dataset.demoState === active;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function render() {
    if (!isEnabled()) return;
    if ((Store.state.pageName || "") !== "student") return;

    let bar = document.getElementById("sh-demo-states");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "sh-demo-states";
      bar.className = "sh-demo-states";
      bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", UI.t("demoStatesTitle"));
      bar.innerHTML = `
        <span class="sh-demo-states__label">
          <i class="bi bi-sliders2"></i>
          <span>${UI.escapeHtml(UI.t("demoStatesTitle"))}</span>
        </span>
        <span class="sh-demo-states__options">
          ${OPTIONS.map(
            (o) => `
            <button type="button" class="sh-demo-states__btn" data-demo-state="${o.key}" aria-pressed="false">
              <i class="bi ${o.icon}"></i>
              <span>${UI.escapeHtml(UI.t(o.labelKey))}</span>
            </button>`
          ).join("")}
        </span>`;
      document.body.appendChild(bar);
    }
    paintActive();
  }

  function applyState(key) {
    const s = Store.state;
    s.previewState = key === "normal" ? null : key;
    paintActive();
    window.StudentHub.Modules.Feed?.renderNewsFeed();
    window.StudentHub.Modules.Feed?.renderGroupsSidebar?.();
  }

  function bind() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-demo-state]");
      if (!btn) return;
      applyState(btn.dataset.demoState);
    });
  }

  return { render, bind, isEnabled };
})();
