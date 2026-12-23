import { test } from "@playwright/test";

const directory = process.env.SCREENSHOT_DIR;

test.skip(!directory, "Set SCREENSHOT_DIR to capture screenshots");

for (const [label, width, height, theme] of [
  ["desktop", 1440, 900, "light"],
  ["dark", 1440, 900, "dark"],
  ["mobile", 390, 844, "light"],
] as const) {
  test(`capture ${label} screenshots`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: theme });
    const shoot = async (name: string) => {
      await page.waitForLoadState("networkidle");
      // Keeps the pointer off the charts, so no tooltip ends up in the picture.
      await page.mouse.move(0, 0);
      await page.waitForTimeout(1_200);
      await page.screenshot({ path: `${directory}/${label}-${name}.png`, fullPage: true });
    };

    await page.goto("/login");
    await shoot("login");
    await page.getByLabel("Email").fill("admin@doctortracker.com");
    await page.getByLabel("Password", { exact: true }).fill("Admin@123456");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/dashboard/);
    await shoot("dashboard");
    if (label === "mobile") {
      await page.getByRole("button", { name: "Toggle navigation" }).click();
      await page.getByRole("dialog").waitFor();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${directory}/mobile-nav-drawer.png` });
      await page.keyboard.press("Escape");
    }
    await page.goto("/doctors");
    await shoot("doctors");
    await page.goto("/doctors?sort=patients");
    await page
      .getByRole("link", { name: /^View patients of/ })
      .first()
      .click();
    await page.waitForURL(/doctors\/[a-f0-9]+/);
    await shoot("doctor-detail");
    await page.goto("/patients");
    await shoot("patients");
    await page.getByRole("button", { name: "Add Patient" }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${directory}/${label}-add-patient.png` });
    console.log(`${label} console errors:`, JSON.stringify([...new Set(errors)], null, 1));
  });
}

test("capture Spanish screenshot", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  await page.getByLabel("Email").fill("admin@doctortracker.com");
  await page.getByLabel("Password", { exact: true }).fill("Admin@123456");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(/dashboard/);
  await context.addCookies([{ name: "NEXT_LOCALE", value: "es", url: baseURL }]);
  await page.goto("/doctors");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_200);
  await page.screenshot({ path: `${directory}/es-doctors.png`, fullPage: true });
});
