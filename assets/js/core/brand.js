/* =========================================================
   UniSpace brand: the graduation cap mark (inline SVG)
   Inline on purpose — the tassel is a <g class="us-tassel">
   that swings from where it meets the board (80 40).
   One geometry, two colourways switched by CSS per theme.
   ========================================================= */

window.StudentHub = window.StudentHub || {};

window.StudentHub.Brand = (function () {
  "use strict";

  function logo(className, size) {
    var cls = "us-logo" + (className ? " " + className : "");
    var dim = size ? ' width="' + size + '" height="' + size + '"' : "";
    return (
      '<svg class="' +
      cls +
      '" viewBox="0 0 96 96" role="img" aria-label="UniSpace"' +
      dim +
      ">" +
      "<defs>" +
      '<linearGradient id="usDarkTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4fbf5"/></linearGradient>' +
      '<linearGradient id="usDarkRight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cff2ea"/><stop offset="1" stop-color="#8fdccb"/></linearGradient>' +
      '<linearGradient id="usDarkBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8e3d6"/><stop offset="1" stop-color="#3e9e8e"/></linearGradient>' +
      '<linearGradient id="usLightTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17786a"/><stop offset="1" stop-color="#0b3b3d"/></linearGradient>' +
      '<linearGradient id="usLightRight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b3b3d"/><stop offset="1" stop-color="#072a2b"/></linearGradient>' +
      '<linearGradient id="usLightBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a3436"/><stop offset="1" stop-color="#08302f"/></linearGradient>' +
      "</defs>" +
      '<path class="us-fB" d="M24 52 V68 C24 75 36 80 48 80 C60 80 72 75 72 68 V52 L48 64 Z" fill="url(#usDarkBase)"/>' +
      '<polygon class="us-fT" points="48,16 90,37 48,58 6,37" fill="url(#usDarkTop)"/>' +
      '<polygon class="us-fR" points="48,16 90,37 48,37" fill="url(#usDarkRight)"/>' +
      '<circle cx="48" cy="37" r="4" fill="#18b9a6"/>' +
      '<path d="M48 37 L80 40" fill="none" stroke="#18b9a6" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="us-tassel">' +
      '<path d="M80 40 L80 66" fill="none" stroke="#18b9a6" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M76.5 64 H83.5 L86 80 H74 Z" fill="#18b9a6"/>' +
      "</g>" +
      "</svg>"
    );
  }

  return { logo: logo };
})();
