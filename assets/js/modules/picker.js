/* =========================================================
   In-app picker sheet
   ---------------------------------------------------------
   One component for the choices that used to open a native <select>:
   the composer's post type and visibility, and the full reaction list.
   A native select on Android draws its own Material dialog in system
   colours (#232A30 surface, #78CEFD radio), which no CSS of ours can
   reach and which is not the product palette. This sheet is ours.
   ========================================================= */

window.StudentHub = window.StudentHub || {};
window.StudentHub.Modules = window.StudentHub.Modules || {};

window.StudentHub.Modules.Picker = (() => {
  "use strict";

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  let root = null;
  let titleEl = null;
  let listEl = null;
  let onPick = null;
  let lastFocus = null;

  function ensure() {
    if (root) return;
    root = document.createElement("div");
    root.className = "sh-picker";
    root.innerHTML = `
      <div class="sh-picker__backdrop" data-picker-close="1"></div>
      <div class="sh-picker__panel" role="dialog" aria-modal="true">
        <div class="sh-picker__grabber"></div>
        <div class="sh-picker__title"></div>
        <div class="sh-picker__list"></div>
      </div>`;
    document.body.appendChild(root);
    titleEl = root.querySelector(".sh-picker__title");
    listEl = root.querySelector(".sh-picker__list");
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-picker-close]")) {
        close();
        return;
      }
      const item = e.target.closest("[data-picker-value]");
      if (!item) return;
      const cb = onPick;
      const value = item.dataset.pickerValue;
      close();
      if (cb) cb(value);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  function close() {
    if (!root) return;
    root.classList.remove("is-open");
    document.body.classList.remove("sh-picker-open");
    onPick = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function open({ title = "", items = [], grid = false, onPick: cb = null } = {}) {
    ensure();
    lastFocus = document.activeElement;
    onPick = cb;
    titleEl.textContent = title;
    titleEl.classList.toggle("d-none", !title);
    listEl.className = "sh-picker__list" + (grid ? " sh-picker__list--grid" : "");
    listEl.innerHTML = items
      .map((it) =>
        grid
          ? `<button type="button" class="sh-picker__cell${it.selected ? " is-selected" : ""}" data-picker-value="${esc(
              it.value
            )}" title="${esc(it.label)}" aria-label="${esc(it.label)}"><span class="sh-picker__emoji">${
              it.emoji
            }</span></button>`
          : `<button type="button" class="sh-picker__row${it.selected ? " is-selected" : ""}" data-picker-value="${esc(
              it.value
            )}"><span class="sh-picker__label">${esc(it.label)}</span>${
              it.selected ? '<i class="bi bi-check2 sh-picker__check"></i>' : ""
            }</button>`
      )
      .join("");
    root.classList.add("is-open");
    document.body.classList.add("sh-picker-open");
  }

  return { open, close };
})();
