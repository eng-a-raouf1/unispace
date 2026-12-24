/* =========================================================
   Design-system page: theme + language toggles
   Extracted from an inline <script> so the Content-Security-Policy
   can stay script-src 'self' with no 'unsafe-inline'.
   ========================================================= */
(function () {
  var html = document.documentElement;
  var themeBtn = document.getElementById("ds-theme-toggle");
  var themeIcon = document.getElementById("ds-theme-icon");
  var langBtn = document.getElementById("ds-lang-toggle");

  function paintIcon() {
    var dark = html.getAttribute("data-bs-theme") !== "light";
    themeIcon.className = dark ? "bi bi-sun-fill" : "bi bi-moon-stars-fill";
  }

  themeBtn.addEventListener("click", function () {
    var next = html.getAttribute("data-bs-theme") === "light" ? "dark" : "light";
    html.setAttribute("data-bs-theme", next);
    html.setAttribute("data-theme", next);
    try {
      localStorage.setItem("sh_theme", next);
    } catch (e) {}
    paintIcon();
  });

  langBtn.addEventListener("click", function () {
    var next = html.getAttribute("lang") === "ar" ? "en" : "ar";
    html.setAttribute("lang", next);
    html.setAttribute("dir", next === "ar" ? "rtl" : "ltr");
    try {
      localStorage.setItem("sh_lang", next);
    } catch (e) {}
  });

  paintIcon();
})();
