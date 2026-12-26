/* =========================================================
   Arabic-ordered date field
   ---------------------------------------------------------
   A native <input type="date"> prints its own locale order, so an
   Arabic RTL form ended up showing 05/14/2004. This builds the field
   as three selects in day / month / year order (the order an Arabic
   reader expects, and the order RTL lays them out) and keeps the real
   value in a hidden input, so every existing reader of
   `#…-birthdate-input`.value keeps working with an ISO string.
   ========================================================= */

window.StudentHub = window.StudentHub || {};
window.StudentHub.Modules = window.StudentHub.Modules || {};

window.StudentHub.Modules.DateField = (() => {
  "use strict";

  const MONTHS = {
    ar: [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "مايو",
      "يونيو",
      "يوليو",
      "أغسطس",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر"
    ],
    en: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ]
  };

  const LABELS = {
    ar: { day: "اليوم", month: "الشهر", year: "السنة", pick: "—" },
    en: { day: "Day", month: "Month", year: "Year", pick: "—" }
  };

  function lang() {
    const l = window.StudentHub.Store?.state?.lang;
    return l === "en" ? "en" : "ar";
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function parseIso(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    if (!m) return null;
    return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  }

  function daysInMonth(y, m) {
    return new Date(y, m, 0).getDate();
  }

  function yearRange() {
    const now = new Date().getFullYear();
    return { min: 1940, max: now - 10 };
  }

  function options(list, selected, placeholder) {
    const head = placeholder ? `<option value="">${placeholder}</option>` : "";
    return (
      head +
      list
        .map(
          (o) =>
            `<option value="${o.value}"${String(o.value) === String(selected) ? " selected" : ""}>${o.label}</option>`
        )
        .join("")
    );
  }

  function dayOptions(count, selected) {
    const list = [];
    for (let d = 1; d <= count; d++) list.push({ value: d, label: String(d) });
    return options(list, selected, LABELS[lang()].pick);
  }

  function monthOptions(selected) {
    const names = MONTHS[lang()];
    return options(
      names.map((label, i) => ({ value: i + 1, label })),
      selected,
      LABELS[lang()].pick
    );
  }

  function yearOptions(selected) {
    const { min, max } = yearRange();
    const list = [];
    for (let y = max; y >= min; y--) list.push({ value: y, label: String(y) });
    return options(list, selected, LABELS[lang()].pick);
  }

  function html(value) {
    const p = parseIso(value);
    const y = p ? p.y : "";
    const m = p ? p.m : "";
    const d = p ? p.d : "";
    const count = p ? daysInMonth(p.y, p.m) : 31;
    const L = LABELS[lang()];
    // DOM order day, month, year: in RTL the first one lands rightmost,
    // which is where an Arabic reader starts.
    return `
      <select class="form-select sh-date-day" data-date-part="day" aria-label="${L.day}">
        ${dayOptions(count, d)}
      </select>
      <select class="form-select sh-date-month" data-date-part="month" aria-label="${L.month}">
        ${monthOptions(m)}
      </select>
      <select class="form-select sh-date-year" data-date-part="year" aria-label="${L.year}">
        ${yearOptions(y)}
      </select>`;
  }

  function parts(container) {
    return {
      day: container.querySelector('[data-date-part="day"]'),
      month: container.querySelector('[data-date-part="month"]'),
      year: container.querySelector('[data-date-part="year"]')
    };
  }

  function write(container) {
    const target = document.getElementById(container.dataset.dateTarget);
    if (!target) return;
    const { day, month, year } = parts(container);
    const d = Number(day?.value);
    const m = Number(month?.value);
    const y = Number(year?.value);
    if (!d || !m || !y) {
      target.value = "";
      return;
    }
    const maxDay = daysInMonth(y, m);
    const safeDay = Math.min(d, maxDay);
    if (safeDay !== d && day) day.value = String(safeDay);
    target.value = `${y}-${pad(m)}-${pad(safeDay)}`;
  }

  function refreshDays(container) {
    const { day, month, year } = parts(container);
    if (!day || !month || !year) return;
    const y = Number(year.value);
    const m = Number(month.value);
    const keep = Number(day.value) || "";
    const count = y && m ? daysInMonth(y, m) : 31;
    day.innerHTML = dayOptions(count, keep);
  }

  function mount(container, value) {
    if (!container) return;
    container.innerHTML = html(value ?? document.getElementById(container.dataset.dateTarget)?.value);
    write(container);
  }

  function mountAll(root) {
    (root || document).querySelectorAll("[data-date-target]").forEach((el) => mount(el));
  }

  function setValue(targetId, iso) {
    const container = document.querySelector(`[data-date-target="${targetId}"]`);
    if (!container) {
      const hidden = document.getElementById(targetId);
      if (hidden) hidden.value = iso || "";
      return;
    }
    mount(container, iso || "");
  }

  function value(targetId) {
    return document.getElementById(targetId)?.value || "";
  }

  document.addEventListener("change", (e) => {
    const container = e.target.closest(".sh-date-field");
    if (!container) return;
    if (e.target.matches('[data-date-part="month"], [data-date-part="year"]')) {
      refreshDays(container);
    }
    write(container);
  });

  return { mount, mountAll, setValue, value };
})();
