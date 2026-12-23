import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, path = "/login") {
  await page.goto(path);
  await page.getByLabel("Email").fill("admin@doctortracker.com");
  await page.getByLabel("Password", { exact: true }).fill("Admin@123456");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL((url) => url.pathname !== "/login");
}

test("protects portal routes and returns to the requested page after login", async ({ page }) => {
  await page.goto("/doctors?limit=20");
  await expect(page).toHaveURL(/\/login\?redirect=/);

  await signIn(page, page.url());

  await expect(page).toHaveURL(/\/doctors\?limit=20$/);
});

test("ignores an off-site redirect target", async ({ page }) => {
  await signIn(page, "/login?redirect=//example.com");

  await expect(page).toHaveURL(/localhost:\d+\/dashboard$/);
});

test("refreshes an expired access token without interrupting the user", async ({ page }) => {
  await signIn(page);
  await page.waitForTimeout(6_000);
  const refresh = page.waitForResponse((response) => response.url().endsWith("/auth/refresh"));

  await page.getByRole("link", { name: "Patients", exact: true }).click();

  expect((await refresh).status()).toBe(200);
  await expect(page.getByText(/Showing 1–10 of \d+ patients/)).toBeVisible();
});

test("creates a doctor, shows a duplicate email on its field, then deletes the doctor", async ({ page }) => {
  await signIn(page);
  await page.goto("/doctors");
  const fill = async (name: string) => {
    await page.getByRole("button", { name: "Add Doctor" }).click();
    const dialog = page.getByRole("dialog", { name: "Add doctor" });
    for (const [label, value] of [
      ["Name", name],
      ["Specialization", "Cardiology"],
      ["Hospital", "City General Hospital"],
      ["Phone", "+1 555 9999"],
      ["Email", "e2e.doctor@example.com"],
    ]) {
      await dialog.getByLabel(label, { exact: true }).fill(value);
    }
    await dialog.getByRole("button", { name: "Create" }).click();
  };

  await fill("Dr. Zed Testing");
  await expect(page.getByRole("dialog", { name: "Add doctor" })).toBeHidden();
  await fill("Dr. Copy");
  await expect(
    page.getByRole("dialog", { name: "Add doctor" }).getByText("A doctor with this email already exists")
  ).toBeVisible();
  await page.getByRole("dialog", { name: "Add doctor" }).getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Discard changes" }).click();

  await page.getByRole("searchbox").fill("Zed Testing");
  await page.getByRole("button", { name: "Delete Dr. Zed Testing" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();

  await expect(page.getByText("No records match your active filters")).toBeVisible();
});

test("signs out every open tab", async ({ page, context }) => {
  await signIn(page);
  const otherTab = await context.newPage();
  await otherTab.goto("/patients");
  await expect(otherTab.getByRole("heading", { name: "Patients" })).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();

  await expect(otherTab).toHaveURL(/\/login/);
});

test("navigates from a drawer on mobile without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page);
  await page.getByRole("button", { name: "Toggle navigation menu" }).click();
  await page.getByRole("link", { name: "Doctors", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Navigation" })).toBeHidden();
  await expect(page.getByText(/Showing 1–10/)).toBeVisible();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

  expect(overflow).toBeLessThanOrEqual(0);
});

test("returns to login with a notice when the session cannot be refreshed", async ({ page, context }) => {
  await signIn(page, "/login?redirect=/patients");
  await expect(page.getByRole("heading", { name: "Patients" })).toBeVisible();
  await context.clearCookies({ name: "refreshToken" });
  await page.waitForTimeout(6_000);

  await page.getByRole("link", { name: "Doctors", exact: true }).click();

  await expect(page).toHaveURL(/\/login\?reason=expired&redirect=%2Fdoctors/);
  await expect(page.getByText("Session expired. Please sign in again.")).toBeVisible();
});

test("sanitizes tampered URL parameters and steps back from a page past the end", async ({ page }) => {
  await signIn(page);
  await page.goto("/doctors?page=abc&limit=9999&from=foo");
  await expect(page.getByText(/Showing 1–10 of/)).toBeVisible();

  await page.goto("/doctors?page=99");

  await expect(page).toHaveURL(/page=2$/);
});

test("closes a dialog with Escape and returns focus to its trigger", async ({ page }) => {
  await signIn(page);
  await page.goto("/doctors");
  const trigger = page.getByRole("button", { name: "Add Doctor" });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Add doctor" })).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("dialog", { name: "Add doctor" })).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("deletes a doctor with patients from the detail page after reassigning them", async ({ page }) => {
  await signIn(page);
  await page.goto("/doctors?sort=patients");
  await page
    .getByRole("link", { name: /^View patients of/ })
    .first()
    .click();
  await page.waitForURL(/doctors\/[a-f0-9]+/);
  await page.getByRole("button", { name: /^Delete Dr\./ }).click();
  const dialog = page.getByRole("alertdialog");

  await dialog.getByRole("combobox", { name: "New doctor" }).click();
  await page.getByRole("option").nth(1).click();
  await dialog.getByRole("button", { name: "Reassign and delete" }).click();

  await expect(page).toHaveURL(/\/doctors\?sort=patients$/);
  await expect(page.getByText("15 doctors", { exact: true })).toBeVisible();
});

test("adds, edits, reassigns and deletes a patient without carrying values between forms", async ({ page }) => {
  await signIn(page);
  await page.goto("/patients");
  await page.getByRole("button", { name: "Add Patient" }).click();
  const create = page.getByRole("dialog", { name: "Add patient" });
  await create.getByLabel("Name").fill("Zara Testcase");
  await create.getByLabel("Age").fill("34");
  await create.getByLabel("Phone").fill("+1 555 7777");
  await create.getByLabel("Condition").fill("Asthma");
  await create.getByRole("combobox", { name: "Assigned doctor" }).fill("Amina");
  await page.getByRole("option", { name: /Amina Rahman/ }).click();
  await create.getByRole("button", { name: "Create" }).click();
  await expect(create).toBeHidden();

  await page.getByRole("searchbox").fill("Zara");
  await page.getByRole("button", { name: "Edit Zara Testcase" }).click();
  const edit = page.getByRole("dialog", { name: "Edit patient" });
  await expect(edit.getByLabel("Age")).toHaveValue("34");
  await edit.getByRole("combobox", { name: "Assigned doctor" }).fill("Kavya");
  await page.getByRole("option", { name: /Kavya Iyer/ }).click();
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("cell", { name: "Dr. Kavya Iyer" })).toBeVisible();

  await page.getByRole("button", { name: "Add Patient" }).click();
  await expect(create.getByLabel("Name")).toHaveValue("");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Delete Zara Testcase" }).click();
  await page
    .getByRole("alertdialog", { name: "Delete Zara Testcase?" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("No records match your active filters")).toBeVisible();
});

test("filters by a date preset and by a custom calendar range", async ({ page }) => {
  await signIn(page);
  await page.goto("/patients");
  const trigger = page.getByRole("button", { name: /^Date range:/ });

  await trigger.click();
  await page.getByRole("button", { name: "Last 4 months" }).click();
  await expect(page).toHaveURL(/from=\d{4}-\d{2}-\d{2}&to=\d{4}-\d{2}-\d{2}/);
  await expect(trigger).toHaveText("Last 4 months");

  await trigger.click();
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page).not.toHaveURL(/from=/);

  await trigger.click();
  // Outside days repeat in the neighbouring month, so take the first month's own cells.
  const month = page.getByRole("grid").first().locator("td:not([data-outside]) button");
  await month.nth(4).click();
  await month.nth(11).click();
  await page.getByRole("button", { name: "Apply" }).click();

  await expect(page).toHaveURL(/from=\d{4}-\d{2}-05&to=\d{4}-\d{2}-12/);
});

test("offers the same presets on the dashboard", async ({ page }) => {
  await signIn(page);

  await page.getByRole("button", { name: /^Date range:/ }).click();
  await page.getByRole("button", { name: "This year" }).click();

  await expect(page).toHaveURL(/range=thisYear/);
  await expect(page.getByText(/\+\d+ in range/).first()).toBeVisible();
});

test("announces animated dashboard figures as whole numbers", async ({ page }) => {
  await signIn(page);

  await expect(page.getByRole("listitem").filter({ hasText: "Total patients" })).toMatchAriaSnapshot(`
    - listitem:
      - text: Total patients
      - paragraph: /^\\d{2,}$/
      - paragraph: /in range/
  `);
});

test("goes back to the previous page from a doctor, or to the list when opened directly", async ({ page }) => {
  await signIn(page);
  await page.goto("/doctors?limit=20");
  const viewPatients = page.getByRole("link", { name: /^View patients/ }).first();
  const doctorPath = await viewPatients.getAttribute("href");
  await viewPatients.click();
  await page.getByRole("button", { name: "Go back" }).click();
  await expect(page).toHaveURL(/\/doctors\?limit=20$/);

  const directTab = await page.context().newPage();
  await directTab.goto(doctorPath!);
  await directTab.getByRole("button", { name: "Go back" }).click();
  await expect(directTab).toHaveURL(/\/doctors$/);
});

test("switches the interface to Spanish and remembers the choice", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Change language" }).click();
  await page.getByRole("menuitemradio", { name: "Español" }).click();

  await expect(page.getByRole("heading", { name: "Panel", level: 1 })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.getByRole("link", { name: "Médicos", exact: true }).click();
  await expect(page.getByRole("button", { name: "Añadir médico" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Añadir médico" })).toBeVisible();

  await page.getByRole("button", { name: "Cambiar idioma" }).click();
  await page.getByRole("menuitemradio", { name: "English" }).click();
  await expect(page.getByRole("button", { name: "Add Doctor" })).toBeVisible();
});

test("keeps each section's filters when moving through the sidebar, until logout", async ({ page }) => {
  await signIn(page);
  await page.goto("/doctors?limit=20&sort=name");
  await page.getByRole("link", { name: "Patients", exact: true }).click();
  await expect(page).toHaveURL(/\/patients$/);
  await page.getByRole("link", { name: "Doctors", exact: true }).click();
  await expect(page).toHaveURL(/\/doctors\?limit=20&sort=name$/);

  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL(/\/login/);
  await signIn(page);
  await page.getByRole("link", { name: "Doctors", exact: true }).click();
  await expect(page).toHaveURL(/\/doctors$/);
});
