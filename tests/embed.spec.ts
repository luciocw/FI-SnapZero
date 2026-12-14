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
      if (e.data.type === "snap:ready" && !iframe.dataset.sent) {
        iframe.dataset.sent = "yes";
        iframe.contentWindow?.postMessage(
          { type: "snap:session", member: true, scope: "a".repeat(64) },
          location.origin,
        );
      }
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
  const login = (id: string) =>
    page.evaluate(
      (value) =>
        document
          .querySelector("iframe")!
          .contentWindow!.postMessage(
            { type: "snap:session", member: true, scope: value.repeat(64) },
            location.origin,
          ),
      id,
    );
  await login("b");
  await expect(frame.locator(".purple")).toContainText("8 a 14");
  await expect(frame.locator(".purple")).not.toContainText("Retomar");
  await login("a");
  await expect(frame.locator(".purple")).toContainText("Retomar");
  await frame.locator(".purple").click();
  await expect(frame.getByText(/2\/4/)).toBeVisible();
});
