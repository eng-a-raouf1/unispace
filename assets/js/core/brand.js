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
      '<linearGradient id="usDarkTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4FBF5"/></linearGradient>' +
      '<linearGradient id="usDarkRight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#CFF2EA"/><stop offset="1" stop-color="#8FDCCB"/></linearGradient>' +
      '<linearGradient id="usDarkBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8E3D6"/><stop offset="1" stop-color="#3E9E8E"/></linearGradient>' +
      '<linearGradient id="usLightTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17786A"/><stop offset="1" stop-color="#0B3B3D"/></linearGradient>' +
      '<linearGradient id="usLightRight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B3B3D"/><stop offset="1" stop-color="#072B2C"/></linearGradient>' +
      '<linearGradient id="usLightBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A3436"/><stop offset="1" stop-color="#08302F"/></linearGradient>' +
      "</defs>" +
      '<path class="us-fB" d="M24 52 V68 C24 75 36 80 48 80 C60 80 72 75 72 68 V52 L48 64 Z" fill="url(#usDarkBase)"/>' +
      '<polygon class="us-fT" points="48,16 90,37 48,58 6,37" fill="url(#usDarkTop)"/>' +
      '<polygon class="us-fR" points="48,16 90,37 48,37" fill="url(#usDarkRight)"/>' +
      '<circle cx="48" cy="37" r="4" fill="#18B9A6"/>' +
      '<path d="M48 37 L80 40" fill="none" stroke="#18B9A6" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="us-tassel">' +
      '<path d="M80 40 L80 66" fill="none" stroke="#18B9A6" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M76.5 64 H83.5 L86 80 H74 Z" fill="#18B9A6"/>' +
      "</g>" +
      "</svg>"
    );
  }

  return { logo: logo };
})();
