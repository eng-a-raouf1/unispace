/* =========================================================
   UniSpace Synchronous Head Boot & Route/Role Guard
   - Eliminates Light/Dark & RTL/LTR FOUC before first paint
   - Client-side UX Route & Role routing
   ---------------------------------------------------------
   The app runs on any static host (or from the file system), so no
   behaviour here depends on the hostname: preview links, theme and
   language parameters work the same everywhere.

   ⚠️ SECURITY & BACKEND HANDOFF NOTICE (CRITICAL):
   Front-end role checks (e.g. isAdmin, isApprovedStudent, session.role)
   are strictly for USER EXPERIENCE (UX) purposes only!
   They prevent layout flicker, guide navigation, and hide buttons.
   THE BACKEND REST API MUST INDEPENDENTLY ENFORCE AUTHENTICATION,
   ROLE VERIFICATION (e.g. role === 'admin'), AND ACCESS PERMISSIONS
   ON EVERY PROTECTED ENDPOINT (/admin/*, /moderation/*, mutating requests).
   NEVER rely on client-side state, localStorage, or cookies readable
   by JavaScript for security boundaries. Any privileged request without
   valid server-verified admin credentials MUST respond with HTTP 403 Forbidden.
   ========================================================= */

(function () {
  "use strict";

  window.StudentHub = window.StudentHub || {};

  function isPreviewMode() {
    try {
      return new URLSearchParams(window.location.search).get("preview") === "1";
    } catch (e) {
      return false;
    }
  }

  function getPreviewParams() {
    try {
      var p = new URLSearchParams(window.location.search);
      var active = p.get("preview") === "1";
      var th = p.get("theme");
      var lg = p.get("lang");
      var st = p.get("state");
      return {
        isPreview: active,
        theme: th === "dark" || th === "light" ? th : null,
        lang: lg === "en" || lg === "ar" ? lg : null,
        state: active && (st === "loading" || st === "empty" || st === "error") ? st : null
      };
    } catch (e) {
      return { isPreview: false, theme: null, lang: null, state: null };
    }
  }

  /**
   * Evaluates route access for UX navigation guidance.
   * Note: This is NOT an access control security boundary.
   * All actual access control is strictly enforced by the backend API.
   */
  function evaluateRouteAccess(pageName, session) {
    if (isPreviewMode()) {
      return { allow: true };
    }
    var loggedIn = Boolean(session && session.isAuthenticated);
    if (!loggedIn) {
      if (pageName === "login" || pageName === "register" || pageName === "forgot-password") {
        return { allow: true };
      }
      return { allow: false, redirect: "login.html" };
    }

    var role = session.role || "student";
    var verif = session.verification_status || "pending";
    var isAdmin = role === "admin";
    var isApprovedStudent = isAdmin || verif === "approved";

    if (pageName === "admin" && !isAdmin) {
      return {
        allow: false,
        redirect: isApprovedStudent ? "index.html?denied=admin" : "verification-status.html?denied=admin"
      };
    }

    if (pageName === "student" && !isApprovedStudent) {
      return {
        allow: false,
        redirect: "verification-status.html?gate=blocked"
      };
    }

    return { allow: true };
  }

  window.StudentHub.Guard = {
    evaluateRouteAccess: evaluateRouteAccess,
    isPreviewMode: isPreviewMode,
    getPreviewParams: getPreviewParams
  };

  if (typeof document === "undefined" || typeof window === "undefined" || !window.location) return;

  // 1. Theme & Language Pre-Paint Sync
  try {
    var previewInfo = getPreviewParams();
    var th = previewInfo.theme || localStorage.getItem("sh_theme");
    if (th === "dark" || th === "light") {
      document.documentElement.setAttribute("data-bs-theme", th);
      document.documentElement.setAttribute("data-theme", th);
    }
    var lg = previewInfo.lang || localStorage.getItem("sh_lang");
    if (lg === "en" || lg === "ar") {
      document.documentElement.lang = lg;
      document.documentElement.dir = lg === "ar" ? "rtl" : "ltr";
    }
    if (lg === "en") {
      var bsCss = document.getElementById("bootstrap-css");
      if (bsCss) {
        bsCss.href = "assets/vendor/bootstrap/bootstrap.min.css";
      }
    }
  } catch (e) {}

  // 2. Synchronous Route & Role Guard
  //    Only a known signed-out session is redirected here; a browser with no
  //    session at all is left to the app boot (store.js seeds the demo session
  //    on a first visit, then main.js applies the same verdict).
  var pageName = document.documentElement.getAttribute("data-sh-page") || "student";
  if (!isPreviewMode() && (pageName === "student" || pageName === "verification" || pageName === "admin")) {
    try {
      var rawSess = localStorage.getItem("sh_session");
      if (rawSess !== null) {
        var sess = JSON.parse(rawSess);
        var verdict = evaluateRouteAccess(pageName, sess);
        if (!verdict.allow && verdict.redirect) {
          document.documentElement.classList.add("sh-guard-pending");
          window.location.replace(verdict.redirect);
        }
      }
    } catch (err) {
      document.documentElement.classList.add("sh-guard-pending");
      window.location.replace("login.html");
    }
  }
})();
