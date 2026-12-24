/* =========================================================
   UniSpace Environment & Backend Integration Configuration
   ---------------------------------------------------------
   The build ships as a self-contained front end: it runs on any
   static host (or straight from the file system) with no backend,
   no build step and no host whitelist.

   MODES
   - demo (default, everywhere): USE_MOCK_API is true. Every service
     answers from assets/js/data/mockData.js, so login, register,
     feed, chat and the admin console all work with zero setup.
   - production: USE_MOCK_API is false and the app talks to a real
     REST API instead. Opt in explicitly with any of:
       window.__SH_ENV__ = "prod"   (before this script runs)
       ?env=prod                   (URL parameter)
       localStorage.setItem("sh_env", "prod")
     Nothing about the hostname changes behaviour any more.

   BACKEND HANDOFF
   - API_BASE_URL resolves to "/api/v1" (override with
     window.__SH_API_BASE__ or ?api=... if the API lives elsewhere).
   - WS_URL resolves to the current host's secure WebSocket endpoint.
   - mockData.js is only injected when USE_MOCK_API is true, so a
     real deployment keeps test data out of runtime.
   ========================================================= */

(function () {
  "use strict";

  window.StudentHub = window.StudentHub || {};

  const urlParams =
    typeof window !== "undefined" && window.location && window.location.search
      ? new URLSearchParams(window.location.search)
      : null;

  const urlEnv = urlParams ? urlParams.get("env") : null;
  let storedEnv = null;
  try {
    storedEnv = localStorage.getItem("sh_env");
  } catch (e) {
    storedEnv = null;
  }
  const forcedEnv = String(window.__SH_ENV__ || urlEnv || storedEnv || "").toLowerCase();
  const wantsBackend = forcedEnv === "prod" || forcedEnv === "production";
  const currentEnv = wantsBackend ? "production" : "demo";

  const host = typeof window !== "undefined" && window.location ? window.location.host : "localhost:8000";
  const isHttps = typeof window !== "undefined" && window.location && window.location.protocol === "https:";

  const apiOverride = (urlParams && urlParams.get("api")) || window.__SH_API_BASE__ || null;

  const ENV_CONFIGS = {
    demo: {
      USE_MOCK_API: true,
      API_BASE_URL: "/api/v1",
      WS_URL: "",
      AUTH_MODE: "cookie",
      CREDENTIALS_MODE: "include"
    },
    production: {
      USE_MOCK_API: false,
      API_BASE_URL: apiOverride || "/api/v1",
      WS_URL: isHttps ? `wss://${host}/ws` : `ws://${host}/ws`,
      AUTH_MODE: "cookie",
      CREDENTIALS_MODE: "include"
    }
  };

  const activeEnvConfig = ENV_CONFIGS[currentEnv] || ENV_CONFIGS.demo;

  window.StudentHub.Config = {
    APP_NAME: "UniSpace",
    ENV: currentEnv,
    IS_DEV: currentEnv === "demo",
    USE_MOCK_API: activeEnvConfig.USE_MOCK_API,
    API_BASE_URL: activeEnvConfig.API_BASE_URL,
    WS_URL: activeEnvConfig.WS_URL,
    AUTH_MODE: activeEnvConfig.AUTH_MODE,
    CREDENTIALS_MODE: activeEnvConfig.CREDENTIALS_MODE,

    STORAGE_KEYS: {
      LANG: "sh_lang",
      THEME: "sh_theme",
      TOKEN: "sh_access_token",
      SESSION: "sh_session",
      MOCK_DB: "sh_mock_db_v4",
      RECENT_EMOJIS: "sh_recent_emojis",
      USER_PREFS: "sh_user_prefs"
    },
    ROUTES: {
      LOGIN: "login.html",
      REGISTER: "register.html",
      FORGOT_PASSWORD: "forgot-password.html",
      VERIFICATION: "verification-status.html",
      STUDENT: "index.html",
      ADMIN: "admin.html"
    },
    // Local copies: the site ships its own Bootstrap and icon fonts, so it
    // renders identically offline and on any host.
    CDN: {
      BOOTSTRAP_RTL: "assets/vendor/bootstrap/bootstrap.rtl.min.css",
      BOOTSTRAP_RTL_SRI: "",
      BOOTSTRAP_LTR: "assets/vendor/bootstrap/bootstrap.min.css",
      BOOTSTRAP_LTR_SRI: ""
    },
    REACTION_MAP: {
      like: { emoji: "👍", labelKey: "reactLike", cls: "liked" },
      love: { emoji: "❤️", labelKey: "reactLove", cls: "reaction-love" },
      haha: { emoji: "😂", labelKey: "reactHaha", cls: "reaction-haha" },
      insightful: { emoji: "💡", labelKey: "reactInsightful", cls: "reaction-insightful" },
      clap: { emoji: "👏", labelKey: "reactClap", cls: "liked" },
      fire: { emoji: "🔥", labelKey: "reactFire", cls: "reaction-fire" }
    }
  };

  // Inject mockData.js only when the mock API is active. This runs while the
  // document is still parsing (the script is synchronous and in <head>), so the
  // dataset is ready before store.js executes.
  if (window.StudentHub.Config.USE_MOCK_API && typeof document !== "undefined") {
    if (typeof window.StudentHub.MockData !== "function") {
      document.write('<script src="assets/js/data/mockData.js"><\/script>');
    }
  }
})();
