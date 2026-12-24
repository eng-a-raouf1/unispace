const { test, expect } = require("@playwright/test");

/* =========================================================
   UniSpace end-to-end suite (rewritten against the current markup)
   ---------------------------------------------------------
   The app is a static, zero-build site that runs on mock data by
   default, so these tests need no backend and no setup:
       npm run test:e2e
   ========================================================= */

const PAGES = [
  "index.html",
  "login.html",
  "register.html",
  "forgot-password.html",
  "verification-status.html",
  "admin.html",
  "design-system.html"
];

const STUDENT = { email: "ahmed.alaa@eng.cu.edu.eg", password: "123456" };

/** Collects console errors, page errors, failed requests and 4xx/5xx responses. */
function watchProblems(page) {
  const problems = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  page.on("requestfailed", (req) => {
    const failure = req.failure();
    // Navigations we start ourselves (redirects) are not failures.
    if (failure && failure.errorText !== "net::ERR_ABORTED") {
      problems.push(`requestfailed: ${req.url()} ${failure.errorText}`);
    }
  });
  page.on("response", (res) => {
    if (res.status() >= 400) problems.push(`http ${res.status()}: ${res.url()}`);
  });
  return problems;
}

test.describe("Every page loads clean", () => {
  for (const pageName of PAGES) {
    test(`${pageName} has no console errors, 404s or failed requests`, async ({ page }) => {
      const problems = watchProblems(page);
      await page.goto(`/${pageName}?splash=0`);
      await expect(page.locator("body")).toBeVisible();
      await page.waitForTimeout(1200);
      expect(problems).toEqual([]);
    });
  }
});

test.describe("Boot splash", () => {
  test("plays on a cold open and removes itself", async ({ page }) => {
    await page.goto("/index.html");
    await expect(page.locator("#us-splash")).toBeAttached();
    await expect(page.locator("#us-splash")).toHaveCount(0, { timeout: 12000 });
  });

  test("?splash=0 skips it", async ({ page }) => {
    await page.goto("/index.html?splash=0");
    await expect(page.locator("#us-splash")).toHaveCount(0);
  });
});

test.describe("Authentication", () => {
  test("student login with mock data lands on the feed", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/login.html?splash=0");
    await page.fill("#login-email", STUDENT.email);
    await page.fill("#login-password", STUDENT.password);
    await Promise.all([
      page.waitForURL("**/index.html", { timeout: 15000 }),
      page.click('#student-login-form button[type="submit"]')
    ]);
    await expect(page.locator("#news-feed-container .sh-post-card").first()).toBeVisible();
    expect(problems).toEqual([]);
  });

  test("a wrong password shows an inline error and stays on the login page", async ({ page }) => {
    await page.goto("/login.html?splash=0");
    await page.fill("#login-email", STUDENT.email);
    await page.fill("#login-password", "wrong-password");
    await page.click('#student-login-form button[type="submit"]');
    await expect(page.locator("#login-error-alert")).toBeVisible();
    await expect(page).toHaveURL(/login\.html/);
  });

  test("admin quick-login opens the admin console", async ({ page }) => {
    await page.goto("/login.html?splash=0");
    await Promise.all([
      page.waitForURL("**/admin.html", { timeout: 15000 }),
      page.click('[data-quick-login="admin"]')
    ]);
    await expect(page.locator("#admin-verifications-tbody tr").first()).toBeVisible();
  });

  test("registration submits and lands on the verification page", async ({ page }) => {
    await page.goto("/register.html?splash=0");
    const stamp = Date.now();
    await page.fill("#reg-fullname", "طالب اختبار آلي");
    await page.fill("#reg-email", `e2e.${stamp}@eng.cu.edu.eg`);
    await page.fill("#reg-password", "123456");
    await page.fill("#reg-faculty", "كلية الهندسة - جامعة القاهرة");
    await page.setInputFiles("#reg-id-upload", {
      name: "id-card.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64"
      )
    });
    await Promise.all([
      page.waitForURL("**/verification-status.html", { timeout: 15000 }),
      page.click('#student-register-form button[type="submit"]')
    ]);
    await expect(page.locator("#verification-status-body")).toContainText(/مراجعة|Review|Pending|قيد/);
  });

  test("signing out returns to the login page", async ({ page }) => {
    await page.goto("/index.html?splash=0");
    await page.click("#profileDropdownBtn");
    await Promise.all([page.waitForURL("**/login.html", { timeout: 15000 }), page.click("#logout-btn")]);
    await expect(page.locator("#student-login-form")).toBeVisible();
  });
});

test.describe("Student app", () => {
  test("a new post is published into the feed", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/index.html?splash=0");
    const text = `E2E post ${Date.now()}`;
    await page.fill("#new-post-content", text);
    await page.click("#publish-post-btn");
    await expect(page.locator("#news-feed-container")).toContainText(text);
    expect(problems).toEqual([]);
  });

  test("the messenger sends a message in the split chat view", async ({ page }) => {
    await page.goto("/index.html?splash=0");
    await page.click('[data-student-tab="chat"]');
    await expect(page.locator("#split-chat-text-input")).toBeVisible();
    const text = `E2E chat ${Date.now()}`;
    await page.fill("#split-chat-text-input", text);
    await page.press("#split-chat-text-input", "Enter");
    await expect(page.locator("#split-chat-messages-pane")).toContainText(text);
  });

  test("theme and language choices survive a page change", async ({ page }) => {
    await page.goto("/index.html?splash=0");
    const before = await page.locator("html").getAttribute("data-bs-theme");
    await page.click("#theme-toggle-btn");
    await expect(page.locator("html")).not.toHaveAttribute("data-bs-theme", before);
    const chosenTheme = await page.locator("html").getAttribute("data-bs-theme");

    await page.click("#lang-toggle-btn");
    const chosenLang = await page.locator("html").getAttribute("lang");

    await page.goto("/login.html?splash=0");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-bs-theme", chosenTheme);
    await expect(html).toHaveAttribute("lang", chosenLang);
    await expect(html).toHaveAttribute("dir", chosenLang === "ar" ? "rtl" : "ltr");
  });
});

test.describe("Host independence", () => {
  test("the app works on a host it has never seen (unispace.test)", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("http://unispace.test:8123/index.html?splash=0");
    const config = await page.evaluate(() => ({
      env: window.StudentHub.Config.ENV,
      mock: window.StudentHub.Config.USE_MOCK_API
    }));
    expect(config).toEqual({ env: "demo", mock: true });
    await expect(page.locator("#news-feed-container .sh-post-card").first()).toBeVisible();
    expect(problems).toEqual([]);
  });
});

test.describe("Mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the feed renders with the bottom navigation", async ({ page }) => {
    await page.goto("/index.html?splash=0");
    await expect(page.locator("#news-feed-container .sh-post-card").first()).toBeVisible();
    await expect(page.locator("#sh-bottom-nav")).toBeVisible();
  });
});
