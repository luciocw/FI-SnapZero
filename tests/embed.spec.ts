import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("host grants full mode and revokes on logout", async ({ page }) => {
  const html = readFileSync("dist/portable/index.html", "utf8");
  await page.goto("/?lang=pt-BR");
  await page.evaluate((doc) => {
    const iframe = document.createElement("iframe");
    iframe.srcdoc = doc;
    iframe.width = "370";
    iframe.height = "750";
    addEventListener("message", (e) => {
      if (e.data.type === "snap:ready")
        iframe.contentWindow?.postMessage(
          { type: "snap:session", member: true },
          location.origin,
        );
    });
    document.body.replaceChildren(iframe);
  }, html);
  const frame = page.frameLocator("iframe");
  await expect(frame.locator(".purple")).not.toContainText("Conta FI");
  await frame.locator(".purple").click();
  await frame.getByText(/Draft/).click();
  await frame.locator(".row:not(.dilemma) button").first().click();
  await frame.locator(".row button").last().click();
  await frame.getByText(/Continuar/).click();
  await page.evaluate(() =>
    document
      .querySelector("iframe")!
      .contentWindow!.postMessage(
        { type: "snap:session", member: false },
        location.origin,
      ),
  );
  await expect(frame.getByText(/Entre com uma conta/)).toBeVisible();
});
