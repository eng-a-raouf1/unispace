/* =========================================================
   UniSpace boot splash controller
   - plays once per full page load (it is static markup, not a route)
   - the app mounts behind it, so nothing jumps when it fades
   - tap / click / keypress skips straight to the end
   - honours prefers-reduced-motion and the saved theme
   ========================================================= */

(function () {
  "use strict";

  var splash = document.getElementById("us-splash");
  if (!splash) return;

  var params = new URLSearchParams(window.location.search);

  function drop() {
    if (splash.parentNode) splash.parentNode.removeChild(splash);
  }

  if (params.get("splash") === "0") {
    drop();
    return;
  }

  // "Runs once per app open": a full load from inside the site is an internal
  // navigation, so it does not replay the splash. Direct opens, refreshes and
  // hard links do. ?splash=1 forces it.
  var SEEN_KEY = "us_splash_seen";
  var force = params.get("splash") === "1";
  var navType = "navigate";
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (nav && nav.type) navType = nav.type;
  } catch (e) {}
  var sameOriginRef = false;
  try {
    sameOriginRef =
      Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
  } catch (e) {}
  var seen = false;
  try {
    seen = sessionStorage.getItem(SEEN_KEY) === "1";
  } catch (e) {}

  if (!force && navType !== "reload" && sameOriginRef && seen) {
    drop();
    return;
  }
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch (e) {}

  var tile = document.getElementById("us-splash-tile");
  var glow = document.getElementById("us-splash-glow");
  var ring = document.getElementById("us-splash-ring");
  var word = document.getElementById("us-splash-word");
  var tag = document.getElementById("us-splash-tag");
  var rule = document.getElementById("us-splash-rule");
  var dustBox = document.getElementById("us-splash-dust");
  var logo = document.getElementById("us-splash-logo");
  var tassel = logo ? logo.querySelector(".us-tassel") : null;
  var letters = word ? Array.prototype.slice.call(word.querySelectorAll("span")) : [];

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("us-splash-lock");

  var removed = false;
  function remove() {
    if (removed) return;
    removed = true;
    document.documentElement.classList.remove("us-splash-lock");
    if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
  }

  function fadeOut(dur) {
    splash.classList.add("is-out");
    if (dur <= 0) {
      remove();
      return;
    }
    window.setTimeout(remove, dur + 40);
  }

  /* ---------- reduced motion: finished frame, short hold ---------- */
  if (reduced) {
    splash.classList.add("is-static");
    var holdTimer = window.setTimeout(function () {
      fadeOut(200);
    }, 420);
    var skipReduced = function () {
      window.clearTimeout(holdTimer);
      fadeOut(120);
    };
    splash.addEventListener("pointerdown", skipReduced, { once: true });
    splash.addEventListener("keydown", skipReduced, { once: true });
    return;
  }

  /* ---------- dust particles ---------- */
  var P = [
    [-58, -46, 5, "#3b46f2"],
    [-34, -72, 4, "#ffffff"],
    [-12, -58, 3, "#3b46f2"],
    [46, -64, 5, "#ffffff"],
    [70, -38, 4, "#3b46f2"],
    [-64, 20, 4, "#ffffff"],
    [62, 26, 5, "#3b46f2"],
    [-20, -92, 3, "#ffffff"],
    [26, -88, 4, "#3b46f2"],
    [-46, 52, 3, "#3b46f2"],
    [44, 58, 4, "#ffffff"],
    [8, -104, 3, "#3b46f2"]
  ];

  var D = [];
  if (dustBox) {
    D = P.map(function (p, i) {
      var el = document.createElement("i");
      el.style.width = p[2] + "px";
      el.style.height = p[2] + "px";
      el.style.background = p[3];
      el.style.left = p[0] + "px";
      el.style.top = p[1] + "px";
      dustBox.appendChild(el);
      return { el: el, ph: i * 0.083 };
    });
  }

  function cl(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function eo3(x) {
    return 1 - Math.pow(1 - x, 3);
  }
  function eob(x) {
    var c = 1.6;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  }

  var TS = 0;
  var TD = 980;
  var GS = 170;
  var GD = 1250;
  var LS = 600;
  var LG = 36;
  var LD = 640;
  var TG = 1010;
  var TGD = 700;
  var RS = 1150;
  var RD = 760;
  var FS = 1500;
  var SW = 880;

  function setT(t) {
    var p = cl((t - TS) / TD);
    var e = eob(p);
    var floatY = t > FS ? -4.5 * Math.sin(((t - FS) / 950) * Math.PI) : 0;

    if (tile) {
      tile.style.opacity = cl(p * 2.4);
      tile.style.transform =
        "translateY(" + (-150 * (1 - e) + floatY) + "px) scale(" + (0.72 + 0.28 * e) + ")";
      tile.style.filter = "blur(" + 11 * (1 - cl(p * 1.7)) + "px)";
    }

    if (glow) {
      var g = cl((t - GS) / GD);
      glow.style.opacity = (0.55 * (1 - g * 0.45)).toFixed(3);
      glow.style.transform = "scale(" + (0.5 + 0.85 * g) + ")";
    }

    if (ring) {
      var rc = t > 900 ? t - 900 : -1;
      if (rc >= 0) {
        ring.style.opacity = (0.25 + 0.5 * Math.sin(Math.min(1, rc / 900) * Math.PI)).toFixed(3);
        ring.style.transform = "rotate(" + (rc * 0.075).toFixed(1) + "deg)";
      } else {
        ring.style.opacity = 0;
      }
    }

    if (tassel) {
      var sw = t < SW ? 0 : 14 * Math.sin((t - SW) / 300) * Math.min(1, (t - SW) / 600);
      tassel.setAttribute("transform", "rotate(" + sw.toFixed(2) + " 80 40)");
    }

    if (t > FS) {
      var gp = ((t - 1500) % 3200) / 3200;
      letters.forEach(function (s, i) {
        if (s.className === "us-g") {
          s.style.backgroundPosition = ((1 - gp) * 130 - i * 4).toFixed(1) + "% 50%";
        }
      });
    }

    letters.forEach(function (s, i) {
      var st = LS + i * LG;
      var e2 = eo3(cl((t - st) / LD));
      s.style.opacity = e2.toFixed(3);
      s.style.transform = "translateY(" + (24 * (1 - e2)).toFixed(2) + "px)";
    });

    if (tag) {
      var e3 = eo3(cl((t - TG) / TGD));
      tag.style.opacity = e3.toFixed(3);
      tag.style.transform = "translateY(" + (14 * (1 - e3)).toFixed(2) + "px)";
      tag.style.letterSpacing = (1.6 + 1.6 * e3).toFixed(2) + "px";
    }

    if (rule) {
      var e4 = eo3(cl((t - RS) / RD));
      rule.style.opacity = e4.toFixed(3);
      rule.style.transform = "scaleX(" + e4.toFixed(3) + ")";
    }

    D.forEach(function (d, i) {
      var ph = (t * 0.00024 + d.ph) % 1;
      d.el.style.opacity = t < 800 ? 0 : (ph < 0.2 ? ph / 0.2 : 1 - (ph - 0.2) / 0.8).toFixed(3);
      d.el.style.transform =
        "translateY(" +
        (-ph * 96).toFixed(1) +
        "px) scale(" +
        (1 - ph * 0.35).toFixed(2) +
        ") rotate(" +
        (ph * 90).toFixed(0) +
        "deg)";
    });
  }

  // The splash is a greeting, not a loading gate. Phones get a shorter one
  // because that is where the wait was actually felt.
  // Short enough that the greeting never reads as loading: the app is
  // already mounted behind it, so this is the only wait it adds.
  var SMALL = window.matchMedia && window.matchMedia("(max-width: 767.98px)").matches;
  var TL_END = Math.max(RS + RD, TG + TGD, FS, 1500);
  var K = SMALL ? 0.62 : 1;
  var TOTAL = TL_END * K + 40;
  var CEIL = 3000;
  var FADE = 220;
  var start = performance.now();
  var raf = 0;
  var finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    setT(TL_END);
    fadeOut(FADE);
  }

  function loop(now) {
    var t = now - start;
    setT(t / K);
    if (t >= TOTAL) {
      finish();
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  raf = requestAnimationFrame(loop);
  window.setTimeout(finish, CEIL);

  /* ---------- skip ---------- */
  function skip() {
    if (finished) return;
    finish();
  }

  splash.addEventListener("pointerdown", skip, { once: true });
  splash.addEventListener("keydown", skip, { once: true });
  window.addEventListener(
    "keydown",
    function (e) {
      if (!finished) {
        e = e || window.event;
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") skip();
      }
    },
    { once: true }
  );
})();
