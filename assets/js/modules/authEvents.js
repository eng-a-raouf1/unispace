/* =========================================================
   Auth & Verification Event Handlers Module
   ========================================================= */

window.StudentHub = window.StudentHub || {};
window.StudentHub.Modules = window.StudentHub.Modules || {};

window.StudentHub.Modules.AuthEvents = (() => {
  "use strict";

  const { Config, Store, UI, Services, Modules } = window.StudentHub;
  const { ROUTES } = Config;
  const {
    t,
    sanitizeText,
    validateUploadFile,
    showToast,
    readImageFileAsDataUrl,
    setButtonLoading,
    isValidEmail,
    isUniversityEmail,
    looksLikePhoneNumber,
    setFieldInvalid,
    clearFieldValidation,
    clearFormValidation
  } = UI;

  function bind(ctx) {
    const s = Store.state;
    const { router } = ctx;

    // Login Form
    document.getElementById("student-login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormValidation(e.target);
      const emailEl = document.getElementById("login-email");
      const passEl = document.getElementById("login-password");
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const email = emailEl.value.trim();
      const password = passEl.value;

      let valid = true;
      if (!isValidEmail(email)) {
        setFieldInvalid(emailEl, t("errInvalidEmail"));
        valid = false;
      }
      if (!password || password.length < 6) {
        setFieldInvalid(passEl, t("errShortPassword"));
        valid = false;
      }
      if (!valid) {
        showToast(t("errFormValidationToast"), "warning");
        return;
      }

      setButtonLoading(submitBtn, true);
      try {
        if (await Modules.AuthVerification.performLogin(email, password, router)) {
          e.target.reset();
        }
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });

    document.getElementById("toggle-login-password")?.addEventListener("click", () => {
      const input = document.getElementById("login-password");
      const icon = document.querySelector("#toggle-login-password i");
      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      if (icon) icon.className = isHidden ? "bi bi-eye-slash" : "bi bi-eye";
    });

    document.getElementById("switch-to-register-link")?.addEventListener("click", () => {
      bootstrap.Tab.getOrCreateInstance(document.getElementById("tab-auth-register-btn")).show();
    });

    /* Demo sign-in. The seeded accounts no longer share a password, so these
       buttons hand the account straight to the demo path instead of typing a
       literal password into the form. */
    document.querySelectorAll("[data-quick-login]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const mode = btn.dataset.quickLogin;
        const emailMap = {
          admin: "admin@cu.edu.eg",
          pending: "ziad.tarek@cis.asu.edu.eg",
          rejected: "layla.hassan@eng.cu.edu.eg",
          mariam: "mariam.tarek@cis.asu.edu.eg",
          student: "ahmed.alaa@eng.cu.edu.eg"
        };
        btn.disabled = true;
        try {
          await Modules.AuthVerification.performDemoLogin(emailMap[mode] || emailMap.student);
        } finally {
          btn.disabled = false;
        }
      });
    });

    // Registration ID Preview & Submit
    document.getElementById("reg-id-upload")?.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const check = validateUploadFile(file, "image");
      if (!check.ok) {
        setFieldInvalid(e.target, t(check.errorKey));
        e.target.value = "";
        return;
      }
      clearFieldValidation(e.target);
      readImageFileAsDataUrl(file, (dataUrl) => {
        const img = document.getElementById("reg-id-preview-img");
        const ph = document.getElementById("reg-id-preview-placeholder");
        img.src = dataUrl;
        img.classList.remove("d-none");
        img.removeAttribute("hidden");
        ph.classList.add("d-none");
      });
    });

    document.getElementById("student-register-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormValidation(e.target);
      const nameEl = document.getElementById("reg-fullname");
      const emailEl = document.getElementById("reg-email");
      const passEl = document.getElementById("reg-password");
      const facEl = document.getElementById("reg-faculty");
      const fileEl = document.getElementById("reg-id-upload");
      const submitBtn = e.target.querySelector('button[type="submit"]');

      const name = sanitizeText(nameEl.value, 80);
      const email = sanitizeText(emailEl.value, 120);
      const password = passEl.value;
      const faculty = sanitizeText(facEl.value, 120);
      const idFile = fileEl.files?.[0] || null;
      const previewImg = document.getElementById("reg-id-preview-img").getAttribute("src") || "";

      /* Each field takes its own kind of value. Autofill (and a hurried
         typist) used to be able to park a phone number in the faculty field
         and a personal mailbox in the university-email field; both are
         rejected here with a message that says what the field wants. */
      let valid = true;
      if (name.length < 4) {
        setFieldInvalid(nameEl, t("errMinNameLength"));
        valid = false;
      } else if (looksLikePhoneNumber(name) || name.includes("@")) {
        setFieldInvalid(nameEl, t("errNameNotPhone"));
        valid = false;
      }
      if (!isValidEmail(email)) {
        setFieldInvalid(emailEl, t("errInvalidEmail"));
        valid = false;
      } else if (!isUniversityEmail(email)) {
        setFieldInvalid(emailEl, t("errPersonalEmail"));
        valid = false;
      }
      if (!password || password.length < 6) {
        setFieldInvalid(passEl, t("errShortPassword"));
        valid = false;
      }
      if (!faculty) {
        setFieldInvalid(facEl, t("errRequiredField"));
        valid = false;
      } else if (looksLikePhoneNumber(faculty) || isValidEmail(faculty)) {
        setFieldInvalid(facEl, t("errFacultyNotPhone"));
        valid = false;
      }
      const fileCheck = validateUploadFile(idFile, "image");
      if (!fileCheck.ok) {
        setFieldInvalid(fileEl, t(fileCheck.errorKey));
        valid = false;
      }
      if (!valid) {
        showToast(t("errFormValidationToast"), "warning");
        return;
      }

      setButtonLoading(submitBtn, true);
      try {
        s.isAuthenticated = true;
        await Services.Auth.register({
          full_name: name,
          email,
          password,
          faculty,
          idCardFile: idFile,
          previewImg
        });
        Store.saveState?.();

        e.target.reset();
        const regImg = document.getElementById("reg-id-preview-img");
        const regPh = document.getElementById("reg-id-preview-placeholder");
        if (regImg) regImg.classList.add("d-none");
        if (regPh) regPh.classList.remove("d-none");

        Modules.AuthVerification.syncAuthUI();
        showToast(t("toastRegSubmitted"), "success");
        window.location.href = ROUTES.VERIFICATION;
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });

    // Verification View Actions
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-verif-go-campus]")) {
        router.switchRoleView("student");
        router.switchStudentTab("feed");
        return;
      }
      if (e.target.closest("[data-verif-switch-account]")) {
        Modules.AuthVerification.performLogout(router);
        return;
      }
      if (e.target.closest("[data-verif-open-login]")) {
        const loginTabBtn = document.getElementById("tab-auth-login-btn");
        if (loginTabBtn) bootstrap.Tab.getOrCreateInstance(loginTabBtn).show();
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "verif-file-input") {
        const file = e.target.files?.[0];
        if (!file) return;
        const check = validateUploadFile(file, "image");
        if (!check.ok) {
          setFieldInvalid(e.target, t(check.errorKey));
          showToast(t(check.errorKey), "warning");
          e.target.value = "";
          return;
        }
        /* Showing the preview re-renders the view, and that rebuilds the
           <input type="file"> element. The chosen file lives on the element,
           so the fresh input came back empty about 150ms after the pick and
           the form then always answered "select a photo". The file is held on
           state and put back on the new input after the render. */
        s.verifPendingFile = file;
        readImageFileAsDataUrl(file, (dataUrl) => {
          s.data.currentUser.uploadedIdPreviewUrl = dataUrl;
          Modules.AuthVerification.renderVerificationView();
        });
      }
    });

    document.addEventListener("submit", (e) => {
      if (e.target.id !== "verif-resubmit-form") return;
      e.preventDefault();
      const fileInput = document.getElementById("verif-file-input");
      const submitBtn = e.target.querySelector('button[type="submit"]');
      /* The input holds the file; the pending copy is the fallback if the
         view was re-rendered between the pick and the submit. */
      const file = fileInput?.files?.[0] || s.verifPendingFile || null;
      if (!file) {
        setFieldInvalid(fileInput, t("errVerifFileRequired"));
        showToast(t("errVerifFileRequired"), "warning");
        return;
      }
      const check = validateUploadFile(file, "image");
      if (!check.ok) {
        setFieldInvalid(fileInput, t(check.errorKey));
        showToast(t(check.errorKey), "warning");
        return;
      }

      setButtonLoading(submitBtn, true);
      readImageFileAsDataUrl(file, async (dataUrl) => {
        try {
          await Services.Auth.resubmitIdCard(file, dataUrl);
          s.verifPendingFile = null;
          Modules.AuthVerification.renderVerificationView();
          showToast(t("toastVerifResubmitted"), "success");
        } finally {
          setButtonLoading(submitBtn, false);
        }
      });
    });

    // C5: Forgot & Reset Password Forms
    document.getElementById("forgot-request-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormValidation(e.target);
      const emailEl = document.getElementById("forgot-email");
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const email = emailEl?.value.trim() || "";
      if (!isValidEmail(email)) {
        setFieldInvalid(emailEl, t("errInvalidEmail"));
        showToast(t("errFormValidationToast"), "warning");
        return;
      }

      const errorEl = document.getElementById("forgot-error-alert");
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.classList.add("d-none");
      }

      setButtonLoading(submitBtn, true);
      try {
        const resetService = Services.Reset;
        if (!resetService || typeof resetService.requestPasswordReset !== "function") {
          throw new Error(t("forgotRequestError"));
        }
        const res = await resetService.requestPasswordReset(email);
        if (!res || res.ok === false) throw new Error(t("forgotRequestError"));

        document.getElementById("reset-target-email").value = email;
        document.getElementById("reset-token-input").value = res.resetToken || "";
        // The "we sent you a link" card is a claim about an email. It only
        // appears once the request actually succeeded.
        e.target.classList.add("d-none");
        document.getElementById("forgot-sent-card")?.classList.remove("d-none");
      } catch (err) {
        // No fake success: say what happened and leave the form as it was.
        if (errorEl) {
          errorEl.textContent = err?.message || t("forgotRequestError");
          errorEl.classList.remove("d-none");
        } else {
          showToast(err?.message || t("forgotRequestError"), "danger");
        }
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });

    document.getElementById("open-mock-reset-btn")?.addEventListener("click", () => {
      document.getElementById("forgot-sent-card")?.classList.add("d-none");
      document.getElementById("reset-password-form")?.classList.remove("d-none");
    });

    document.getElementById("reset-password-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormValidation(e.target);
      const passEl = document.getElementById("reset-new-password");
      const confirmEl = document.getElementById("reset-confirm-password");
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const newPassword = passEl?.value || "";
      const confirmPassword = confirmEl?.value || "";

      let valid = true;
      if (!newPassword || newPassword.length < 6) {
        setFieldInvalid(passEl, t("errShortPassword"));
        valid = false;
      }
      if (newPassword !== confirmPassword) {
        setFieldInvalid(confirmEl, t("errPasswordMismatch"));
        valid = false;
      }
      if (!valid) {
        showToast(t("errFormValidationToast"), "warning");
        return;
      }

      setButtonLoading(submitBtn, true);
      try {
        const resetService = Services.Reset;
        if (!resetService || typeof resetService.confirmPasswordReset !== "function") {
          throw new Error(t("forgotRequestError"));
        }
        const res = await resetService.confirmPasswordReset({
          email: document.getElementById("reset-target-email")?.value || "",
          token: document.getElementById("reset-token-input")?.value || "",
          newPassword
        });
        if (!res || res.ok === false) throw new Error(t("forgotRequestError"));
        showToast(t("toastPasswordResetSuccess"), "success");
        setTimeout(() => {
          window.location.href = ROUTES.LOGIN;
        }, 700);
      } catch (err) {
        showToast(err?.message || t("forgotRequestError"), "danger");
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }

  return { bind };
})();
