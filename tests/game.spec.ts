import { test, expect } from "@playwright/test";
test("start", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Snap Zero/i }).first(),
  ).toBeVisible();
});
